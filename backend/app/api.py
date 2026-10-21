from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from supabase import create_client, Client
from pydantic import BaseModel, Field
from typing import Optional
import os
from dotenv import load_dotenv


load_dotenv()

app = FastAPI()
supabase: Client = create_client(os.getenv("SUPABASE_URL"), os.getenv("SUPABASE_KEY"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite's default port
    allow_methods=["*"],
    allow_headers=["*"],
)

class CalcRequest(BaseModel):
    a: float
    b: float
    operation: str  # "add", "subtract", "multiply", "divide"

class CalcResponse(BaseModel):
    result: float

@app.post("/calculate", response_model=CalcResponse)
def calculate(req: CalcRequest):
    if req.operation == "add":
        return CalcResponse(result=req.a + req.b)
    elif req.operation == "subtract":
        return CalcResponse(result=req.a - req.b)
    elif req.operation == "multiply":
        return CalcResponse(result=req.a * req.b)
    elif req.operation == "divide":
        return CalcResponse(result=req.a / req.b)

@app.get("/artwork")
async def get_artwork():
    data = supabase.table("artwork").select("*").execute()
    return data.data



class ListingCreate(BaseModel):
    artwork_id: str
    seller_id: str
    price: float = Field(gt=0, description="价格必须大于0")

class PurchaseRequest(BaseModel):
    artwork_id: str
    seller_id: str
    buyer_id: str

# get the list of sales
@app.get("/listings/active")
def get_active_listings(page: int = 1, page_size: int = 10):
    start = (page - 1) * page_size
    end = start + page_size - 1
    
    response = supabase.table("listing") \
        .select("*, artwork(title, thumbnail, year_made, artist(artist_name))") \
        .is_("buyer_id", "null") \
        .order("listing_time", desc=True) \
        .range(start, end) \
        .execute()
    
    results = []
    for row in response.data:
        art = row.get("artwork", {})
        artist = art.get("artist", {}) if art else {}
        title = art.get("title") if art else None
        results.append({
            "artwork_id": row["artwork_id"],
            "seller_id": row["seller_id"],
            "price": row["price"],
            "listing_time": row["listing_time"],
            "title": title,             
            "artwork_title": title,     
            "thumbnail": art.get("thumbnail") if art else None,
            "year_made": art.get("year_made") if art else None,
            "artist_name": artist.get("artist_name") if artist else None,
        })
    return results

# sellers put the artwork on sale
@app.post("/listings/create", status_code=status.HTTP_201_CREATED)
def create_listing(data: ListingCreate):
    art_check = supabase.table("artwork").select("artwork_id").eq("artwork_id", data.artwork_id).execute()
    if not art_check.data:
        raise HTTPException(status_code=404, detail="Artwork not found")

    seller_check = supabase.table("seller").select("user_id").eq("user_id", data.seller_id).execute()
    if not seller_check.data:
        raise HTTPException(status_code=404, detail="Seller not found")

    listing_check = supabase.table("listing").select("*").eq("artwork_id", data.artwork_id).is_("buyer_id", "null").execute()
    if listing_check.data:
        raise HTTPException(status_code=400, detail="This artwork is already on sale")

    try:
        supabase.table("listing").insert({
            "artwork_id": data.artwork_id,
            "seller_id": data.seller_id,
            "price": data.price
        }).execute()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Database error: {str(e)}")

    return {"message": "Listing created successfully", "artwork_id": data.artwork_id}

# buyers purchasing
@app.post("/listings/purchase")
def purchase_listing(data: PurchaseRequest):
    buyer_check = supabase.table("buyer").select("user_id").eq("user_id", data.buyer_id).execute()
    if not buyer_check.data:
        raise HTTPException(status_code=404, detail="Buyer not found")

    current_time = datetime.now().isoformat()
    update_res = supabase.table("listing") \
        .update({"buyer_id": data.buyer_id, "purchase_time": current_time}) \
        .eq("artwork_id", data.artwork_id) \
        .eq("seller_id", data.seller_id) \
        .is_("buyer_id", "null") \
        .execute()

    if not update_res.data:
        raise HTTPException(status_code=400, detail="Listing not available or already sold")

    return {"message": "Purchase successful", "buyer_id": data.buyer_id, "artwork_id": data.artwork_id}

# the purchase history of buyers
@app.get("/buyer/{buyer_id}/purchases")
def get_buyer_purchases(buyer_id: str):
    response = supabase.table("listing") \
        .select("*, artwork(title, thumbnail), seller(user_id)") \
        .eq("buyer_id", buyer_id) \
        .order("purchase_time", desc=True) \
        .execute()
    
    results = []
    for row in response.data:
        art = row.get("artwork", {})
        title = art.get("title") if art else None
        results.append({
            "artwork_id": row["artwork_id"],
            "seller_id": row["seller_id"],
            "price": row["price"],
            "purchase_time": row["purchase_time"],
            "title": title,             
            "artwork_title": title,
            "thumbnail": art.get("thumbnail") if art else None,
        })
    return results

# sellers' sales statistics
@app.get("/seller/{seller_id}/sales-summary")
def get_seller_summary(seller_id: str):
    response = supabase.table("listing").select("price", "buyer_id").eq("seller_id", seller_id).execute()
    data = response.data
    
    if not data:
        return {"seller_id": seller_id, "total_listings": 0, "total_sold": 0, "total_revenue": 0.0}
    
    total_listings = len(data)
    sold_items = [item for item in data if item["buyer_id"] is not None]
    total_sold = len(sold_items)
    total_revenue = sum(float(item["price"]) for item in sold_items)
    
    return {
        "seller_id": seller_id,
        "total_listings": total_listings,
        "total_sold": total_sold,
        "total_revenue": total_revenue
    }
