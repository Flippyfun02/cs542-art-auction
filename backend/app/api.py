from collections import defaultdict
from datetime import datetime
import uuid
from fastapi import FastAPI, Depends, HTTPException, status, Request, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from supabase import create_client, Client
from pydantic import BaseModel, Field, model_validator
from typing import Optional, Literal, Annotated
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

# FastAPI's default error body is {"detail": ...}, but your api.ts reads "error"/"details"
@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    return JSONResponse(status_code=exc.status_code, content={"error": exc.detail})

class FilterOptions(BaseModel):
    artists: list[str]
    galleries: list[str]
    mediums: list[str]
    origins: list[str]
    year_min: int | None
    year_max: int | None
@app.get("/artwork/filter-options", response_model=FilterOptions)
async def get_artwork_filters():
    response = supabase.table("filter_options").select("filter_type, filter_value").execute()

    agg = defaultdict(list)
    for row in response.data:
        agg[row["filter_type"]].append(row["filter_value"])

    year_min = (
        supabase.table("artwork")
        .select("year_made")
        .not_.is_("year_made", "null")
        .order("year_made", desc=False)
        .limit(1)
        .execute()
        .data
    )
    year_max = (
        supabase.table("artwork")
        .select("year_made")
        .not_.is_("year_made", "null")
        .order("year_made", desc=True)
        .limit(1)
        .execute()
        .data
    )

    return FilterOptions(
        artists=sorted(agg["artists"]),
        galleries=sorted(agg["galleries"]),
        mediums=sorted(agg["mediums"]),
        origins=sorted(agg["place_origins"]),
        year_min=int(year_min[0]["year_made"]) if year_min else None,
        year_max=int(year_max[0]["year_made"]) if year_max else None,
    )

def resolve_ids(table: str, id_col: str, name_col: str, names: list[str]) -> list:
    res = supabase.table(table).select(id_col).in_(name_col, names).execute()
    return [row[id_col] for row in res.data]

class Filter(BaseModel):
    model_config = {"extra": "forbid"}  # unknown query params -> 422 instead of being silently ignored

    @model_validator(mode="after")
    def check_year_range(self):
        if self.year_min > self.year_max:
            raise ValueError("year_min must be <= year_max")
        return self

    name: str = ""
    artist: list[str] = []
    gallery: list[str] = []
    medium: list[str] = []
    origin: list[str] = []
    year_min: int = Field(default=-3000)
    year_max: int = Field(default=2015)
    sort: Literal["title"] = "title"  # add your other sort options here

@app.get("/artwork")
async def get_artwork(filters: Annotated[Filter, Query()]):
    try:
        q = supabase.table("artwork").select("*")

        if filters.name.strip():
            q = q.ilike("title", f"%{filters.name.strip()}%")
        if filters.artist:
            artist_ids = resolve_ids("artist", "artist_id", "artist_name", filters.artist)
            q = q.in_("artist_id", artist_ids)
        if filters.gallery:
            gallery_ids = resolve_ids("gallery", "gallery_id", "gallery_title", filters.gallery)
            q = q.in_("gallery_id", gallery_ids)
        if filters.medium:
            q = q.in_("medium", filters.medium)
        if filters.origin:
            q = q.in_("place_origin", filters.origin)

        q = q.gte("year_made", filters.year_min).lte("year_made", filters.year_max)

        return q.order(filters.sort).order("artwork_id").execute().data
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": "Could not fetch artwork", "details": str(e)},
        )

@app.get("/artwork/{artwork_id}")
async def get_artwork_by_id(artwork_id: str):
    data = supabase.table("artwork").select("*").eq("artwork_id", artwork_id).limit(1).execute()
    if not data.data:
        raise HTTPException(status_code=404, detail="Artwork not found")
    return data.data[0]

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
        artist = (art.get("artist") or {}) if art else {}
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

    # artwork_id is the primary key: sold records also prevent another insert.
    listing_check = supabase.table("listing").select("artwork_id").eq("artwork_id", data.artwork_id).limit(1).execute()
    if listing_check.data:
        raise HTTPException(status_code=400, detail="A listing already exists for this artwork")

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
    response = supabase.table("listing").select("commission_earnings", "buyer_id",).eq("seller_id", seller_id).execute()
    data = response.data

    if not data:
        return {"seller_id": seller_id, "total_listings": 0, "total_sold": 0, "total_revenue": 0.0}

    total_listings = len(data)
    sold_items = [item for item in data if item["buyer_id"] is not None]
    total_sold = len(sold_items)
    total_revenue = sum(float(item["commission_earnings"]) for item in sold_items)

    return {
        "seller_id": seller_id,
        "total_listings": total_listings,
        "total_sold": total_sold,
        "total_revenue": total_revenue
    }

class LoginRequest(BaseModel):
    email: str


class SignupRequest(BaseModel):
    firstName: str
    lastName: str
    email: str
    budget: float = 5000.0
    password: Optional[str] = None
    favorite_artist_id: Optional[str] = None
    favorite_gallery_id: Optional[str] = None


def buyer_account_preferences(buyer_id: str):
    """Return the names selected during signup, using the existing relationship tables."""
    artist_rows = supabase.table("buyer_follows_artist").select("artist_id").eq("buyer_id", buyer_id).execute().data
    gallery_rows = supabase.table("buyer_favorites_gallery").select("gallery_id").eq("buyer_id", buyer_id).execute().data
    artist_ids = [row["artist_id"] for row in artist_rows]
    gallery_ids = [row["gallery_id"] for row in gallery_rows]
    artists = supabase.table("artist").select("artist_name").in_("artist_id", artist_ids).execute().data if artist_ids else []
    galleries = supabase.table("gallery").select("gallery_title").in_("gallery_id", gallery_ids).execute().data if gallery_ids else []
    return {
        "followed_artist_count": len(artist_ids),
        "favorite_gallery_count": len(gallery_ids),
        "favorite_artists": sorted({row["artist_name"] for row in artists if row.get("artist_name")}),
        "favorite_galleries": sorted({row["gallery_title"] for row in galleries if row.get("gallery_title")}),
    }


@app.post("/auth/login")
def login(data: LoginRequest):
    email = data.email.strip().lower()
    # Check Buyer table
    buyer_res = (
        supabase.table("buyer")
        .select("*")
        .eq("email", email)
        .execute()
    )

    if buyer_res.data:
        user = buyer_res.data[0]
        return {
            "role": "Buyer",
            "user_id": user["user_id"],
            "firstName": user.get("first_name") or user.get("firstName"),
            "lastName": user.get("last_name") or user.get("lastName"),
            "email": user["email"],
            "budget": user.get("budget") or 0,
            **buyer_account_preferences(user["user_id"]),
        }

    # Check Seller table
    seller_res = (
        supabase.table("seller")
        .select("*")
        .eq("email", email)
        .execute()
    )

    if seller_res.data:
        user = seller_res.data[0]
        return {
            "role": "Seller",
            "user_id": user["user_id"],
            "firstName": user.get("first_name") or user.get("firstName"),
            "lastName": user.get("last_name") or user.get("lastName"),
            "email": user["email"],
            "commission_rate": user.get("commission_rate"),
        }

    raise HTTPException(
        status_code=404,
        detail="No buyer or seller found with this email."
    )


@app.post("/auth/signup")
def signup(data: SignupRequest):
    email = data.email.strip().lower()

    # Check whether a buyer account already exists
    existing = (
        supabase.table("buyer")
        .select("*")
        .eq("email", email)
        .execute()
    )
    existing = (
            supabase.table("seller")
            .select("*")
            .eq("email", email)
            .execute()
        )
    
    if existing.data:
        raise HTTPException(
            status_code=400,
            detail="An account with this email already exists."
        )

    # Create the new buyer
    new_buyer = {
        "user_id": str(uuid.uuid4()),
        "first_name": data.firstName,
        "last_name": data.lastName,
        "email": email,
        "budget": data.budget
    }

    res = supabase.table("buyer").insert(new_buyer).execute()

    if not res.data:
        raise HTTPException(
            status_code=500,
            detail="Failed to create buyer account."
        )

    created = res.data[0]

    # Save favorite artist preference if selected
    if data.favorite_artist_id:
        supabase.table("buyer_follows_artist").insert({
            "buyer_id": created["user_id"],
            "artist_id": data.favorite_artist_id
        }).execute()

    # Save favorite gallery preference if selected
    if data.favorite_gallery_id:
        supabase.table("buyer_favorites_gallery").insert({
            "buyer_id": created["user_id"],
            "gallery_id": data.favorite_gallery_id
        }).execute()

    return {
        "role": "Buyer",
        "user_id": created["user_id"],
        "firstName": created.get("first_name") or data.firstName,
        "lastName": created.get("last_name") or data.lastName,
        "email": created["email"],
        "budget": created.get("budget", 5000.0),
        **buyer_account_preferences(created["user_id"]),
    }


@app.get("/artists")
def get_artists():
    res = supabase.table("artist").select("*").execute()
    return res.data


@app.get("/galleries")
def get_galleries():
    res = supabase.table("gallery").select("*").execute()
    return res.data
