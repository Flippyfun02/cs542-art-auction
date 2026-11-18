import traceback
from collections import defaultdict
from datetime import datetime
import uuid
from email.mime import nonmultipart

from fastapi import FastAPI, Depends, HTTPException, status, Request, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from supabase import create_client, Client
from pydantic import BaseModel, Field, model_validator
from typing import Optional, Literal, Annotated, Any
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()
supabase: Client = create_client(os.getenv("SUPABASE_URL"), os.getenv("SUPABASE_KEY"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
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


@app.get("/")
async def root():
    return {"message": "Hello World"}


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
    user_id: str = ""

class Artwork(BaseModel):
    artwork_id: str
    title: str
    dimensions: str | None = None
    medium: str | None = None
    thumbnail: str | None = None
    place_origin: str | None = None
    year_made: int | None = None
    gallery_id: str | None = None
    artist_id: str | None = None
    artist: str | None = None
    gallery: str | None = None
    price: float | None = None
    seller_name: str | None = None
    seller_id: str | None = None
    sold: bool | None = None
    saved: bool | None = None


def full_name(person: dict[str, Any] | None) -> str | None:
    if not person:
        return None
    parts = [person.get("first_name"), person.get("last_name")]
    name = " ".join(p.strip() for p in parts if p and p.strip())
    return name or None


def query_to_artwork(r: dict):
    listing = r.get("listing")
    if isinstance(listing, list):
        listing = listing[0] if listing else None
    listing = listing or {}

    return Artwork(
        artwork_id=r["artwork_id"],
        title=r["title"],
        dimensions=r["dimensions"],
        medium=r["medium"],
        thumbnail=r["thumbnail"],
        place_origin=r["place_origin"],
        year_made=r["year_made"],
        gallery_id=r["gallery_id"],
        artist_id=r["artist_id"],
        artist=(r.get("artist") or {}).get("artist_name"),
        gallery=(r.get("gallery") or {}).get("gallery_title"),
        price=listing.get("price"),
        seller_name=full_name(listing.get("seller")),
        seller_id=listing.get("seller_id"),
        saved=r.get("saved"),
        sold=listing.get("buyer_id") is not None,
    )


@app.get("/artwork", response_model=list[Artwork])
async def get_artwork(filters: Annotated[Filter, Query()]):
    try:
        q = supabase.table("artwork").select("*, artist(artist_name), gallery(gallery_title), listing(price, buyer_id)")

        if filters.name.strip():
            q = q.ilike("title", f"%{filters.name.strip()}%")
        if filters.artist:
            artist_ids = resolve_ids("artist", "artist_id", "artist_name", filters.artist)
            if not artist_ids:
                return []
            q = q.in_("artist_id", artist_ids)
        if filters.gallery:
            gallery_ids = resolve_ids("gallery", "gallery_id", "gallery_title", filters.gallery)
            if not gallery_ids:
                return []
            q = q.in_("gallery_id", gallery_ids)
        if filters.medium:
            q = q.in_("medium", filters.medium)
        if filters.origin:
            q = q.in_("place_origin", filters.origin)

        q = (
            q.gte("year_made", filters.year_min)
            .lte("year_made", filters.year_max)
            .order(filters.sort)
            .order("artwork_id")
        )

        # check if artwork is saved by the user
        saved_ids: set = set()
        if filters.user_id:
            saves = (
                supabase.table("buyer_saves_artwork")
                .select("artwork_id")
                .eq("buyer_id", filters.user_id)
                .execute()
            )
            saved_ids = {s["artwork_id"] for s in saves.data}

        rows = q.execute().data

        return [query_to_artwork({**r, "saved": r["artwork_id"] in saved_ids}) for r in rows]

    except Exception as e:
        traceback.print_exc()
        return JSONResponse(
            status_code=500,
            content={"error": "Could not fetch artwork", "details": str(e)},
        )

@app.post("/artwork/{artwork_id}/save")
async def save_artwork(artwork_id: str, user_id: str):
    try:
        res = supabase.table("buyer_saves_artwork").upsert({
            "artwork_id": artwork_id,
            "buyer_id": user_id
        }, on_conflict="buyer_id,artwork_id").execute()
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(
            status_code=500,
            content={"error": "Could not save artwork", "details": str(e)},
        )
    return {"saved": True, "artwork_id": artwork_id}


@app.delete("/artwork/{artwork_id}/save")
async def unsave_artwork(artwork_id: str, user_id: str):
    try:
        res = (
            supabase.table("buyer_saves_artwork").delete()
            .eq("artwork_id", artwork_id)
            .eq("buyer_id", user_id)
            .execute()
        )
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(
            status_code=500,
            content={"error": "Could not unsave artwork", "details": str(e)},
        )
    return {"saved": False, "artwork_id": artwork_id}


@app.get("/artwork/{artwork_id}")
async def get_artwork_by_id(artwork_id: str, user_id: str | None = None):
    res = supabase.table("artwork").select(
        "*, artist(artist_name), gallery(gallery_title), listing(seller_id, seller(first_name, last_name), price, buyer_id), buyer_saves_artwork(buyer_id)"
    ).eq("artwork_id", artwork_id).limit(1).execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Artwork not found")

    r = res.data[0]
    saves = r.pop("buyer_saves_artwork", [])
    r["saved"] = user_id is not None and any(s["buyer_id"] == user_id for s in saves)
    return query_to_artwork(r)


@app.get("/gallery/{gallery_id}")
def get_gallery_by_id(gallery_id: str):
    res = supabase.table("gallery").select("*").eq("gallery_id", gallery_id).execute()
    return res.data[0] if res.data else None


@app.get("/artist/{artist_id}")
def get_artist_by_id(artist_id: str):
    res = supabase.table("artist").select("*").eq("artist_id", artist_id).execute()
    return res.data[0] if res.data else None


class ListingRequest(BaseModel):
    artwork_id: str
    seller_id: str | None = None
    price: float = Field(gt=0, description="价格必须大于0")


class PurchaseRequest(BaseModel):
    artwork_id: str
    seller_id: str
    buyer_id: str


# get the list of sales
@app.get("/listings/active", response_model=list[Artwork])
def get_active_listings(page: int = 1, page_size: int = 10, user_id: str | None = None):
    start = (page - 1) * page_size
    end = start + page_size - 1

    response = supabase.table("listing_page_view") \
        .select("*") \
        .is_("buyer_id", "null") \
        .order("listing_time", desc=True) \
        .range(start, end) \
        .execute()

    if not response.data:
        return []

    artwork_ids = [row["artwork_id"] for row in response.data]
    artwork_response = (
        supabase.table("artwork")
        .select("*, artist(artist_name), gallery(gallery_title)")
        .in_("artwork_id", artwork_ids)
        .execute()
    )
    artworks_by_id = {row["artwork_id"]: row for row in artwork_response.data}

    # check which of these artworks are saved by the user
    saved_ids: set = set()
    if user_id:
        saves = (
            supabase.table("buyer_saves_artwork")
            .select("artwork_id")
            .eq("buyer_id", user_id)
            .in_("artwork_id", artwork_ids)
            .execute()
        )
        saved_ids = {s["artwork_id"] for s in saves.data}

    listings = []
    for row in response.data:
        artwork_row = artworks_by_id.get(row["artwork_id"])
        if artwork_row is None:
            raise HTTPException(
                status_code=500,
                detail=f"Artwork {row['artwork_id']} for active listing was not found",
            )
        artwork = query_to_artwork(
            {**artwork_row, "saved": (row["artwork_id"] in saved_ids) if user_id else None}
        )
        listings.append(
            artwork.model_copy(
                update={
                    "price": row["price"],
                    "seller_id": row.get("seller_id"),
                    "seller_name": " ".join(
                        name
                        for name in (
                            row.get("seller_first_name"),
                            row.get("seller_last_name"),
                        )
                        if name
                    )
                                   or None,
                }
            )
        )

    return listings

@app.get("/seller/{seller_id}/listings", response_model=list[Artwork])
def get_seller_listings(seller_id: str):
    rows = (
        supabase.table("listing")
        .select("artwork_id, seller_id, price, listing_time")
        .eq("seller_id", seller_id)
        .is_("buyer_id", "null")          # active (unsold) listings only
        .order("listing_time", desc=True)
        .execute()
        .data
    )
    if not rows:
        return []

    artwork_rows = (
        supabase.table("artwork")
        .select("*, artist(artist_name), gallery(gallery_title)")
        .in_("artwork_id", [r["artwork_id"] for r in rows])
        .execute()
        .data
    )
    by_id = {a["artwork_id"]: a for a in artwork_rows}

    results = []
    for r in rows:
        art = by_id.get(r["artwork_id"])
        if art is None:
            continue
        results.append(
            query_to_artwork(art).model_copy(
                update={"price": float(r["price"]), "seller_id": r["seller_id"]}
            )
        )
    return results

@app.get("/buyer/{user_id}/purchased_artworks", response_model=list[Artwork])
def get_buyer_purchased_artworks(user_id: str):
    rows = (
        supabase.table("listing")
        .select("artwork_id, seller_id, price, purchase_time")
        .eq("buyer_id", user_id)
        .order("purchase_time", desc=True)
        .execute()
        .data
    )
    if not rows:
        return []

    artwork_rows = (
        supabase.table("artwork")
        .select("*, artist(artist_name), gallery(gallery_title)")
        .in_("artwork_id", [r["artwork_id"] for r in rows])
        .execute()
        .data
    )
    by_id = {a["artwork_id"]: a for a in artwork_rows}

    results = []
    for r in rows:  # keeps the most recent purchase first
        art = by_id.get(r["artwork_id"])
        if art is None:
            continue
        results.append(
            query_to_artwork(art).model_copy(
                update={"price": float(r["price"]), "seller_id": r["seller_id"]}
            )
        )
    return results


@app.get("/listings/active/{artwork_id}")
def get_active_listing(artwork_id: str):
    response = (
        supabase.table("listing_page_view")
        .select("*")
        .eq("artwork_id", artwork_id)
        .is_("buyer_id", "null")
        .limit(1)
        .execute()
    )
    if not response.data:
        raise HTTPException(status_code=404, detail="Active listing not found")

    row = response.data[0]
    artwork_response = (
        supabase.table("artwork")
        .select("*, artist(artist_name), gallery(gallery_title)")
        .eq("artwork_id", artwork_id)
        .limit(1)
        .execute()
    )
    if not artwork_response.data:
        raise HTTPException(status_code=404, detail="Artwork not found")

    artwork = query_to_artwork(artwork_response.data[0])
    return {
        **artwork.model_copy(
            update={
                "seller_id": row["seller_id"],
                "seller_name": " ".join(
                    name
                    for name in (row.get("seller_first_name"), row.get("seller_last_name"))
                    if name
                )
                               or None,
                "price": row["price"],
            }
        ).model_dump(),
        "listing_time": row["listing_time"],
    }


# sellers put the artwork on sale
@app.post("/listings/create", status_code=status.HTTP_201_CREATED)
def create_listing(data: ListingRequest):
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


@app.patch("/listings/update")
def update_price(data: ListingRequest):
    try:
        supabase.table("listing").update({
            "price": data.price
        }).eq("artwork_id", data.artwork_id).execute()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Database error: {str(e)}")
    return {"message": "Listing updated successfully", "artwork_id": data.artwork_id}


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
def get_buyer_purchases(buyer_id: str, page: int = Query(1, ge=1), page_size: int = Query(100, ge=1, le=100)):
    response = supabase.table("listing") \
        .select("*, artwork(*, artist(artist_name), gallery(gallery_title))") \
        .eq("buyer_id", buyer_id) \
        .order("purchase_time", desc=True) \
        .order("artwork_id") \
        .range((page - 1) * page_size, page * page_size - 1) \
        .execute()

    results = []
    for row in response.data:
        art = row.get("artwork")
        if not art:
            raise HTTPException(status_code=500, detail="Purchased artwork was not found")
        title = art.get("title") if art else None
        results.append({
            **(query_to_artwork(art).model_dump() if art else {}),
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
    response = supabase.table("listing").select("commission_earnings", "buyer_id", ).eq("seller_id",
                                                                                        seller_id).execute()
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


@app.post("/auth/login")
def login(data: LoginRequest):
    # strips whitespace and converts email to lowercase
    email = data.email.strip().lower()
    # checks the buyer table for an existing account with the given email
    buyer_res = supabase.table("buyer").select("*").eq("email", email).execute()
    # if it exists, return the buyer's information
    if buyer_res.data:
        user = buyer_res.data[0]
        return {
            "role": "Buyer",
            "user_id": user["user_id"],
            "firstName": user.get("first_name") or user.get("firstName"),
            "lastName": user.get("last_name") or user.get("lastName"),
            "email": user["email"]
        }

    # checks the seller table for an existing account with the given email
    seller_res = supabase.table("seller").select("*").eq("email", email).execute()
    # if it exists, return the seller's information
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
    # if no buyer or seller is found, prompt user to sign up
    raise HTTPException(
        status_code=404,
        detail="No user found with this email."
    )


@app.post("/auth/signup")
def signup(data: SignupRequest):
    # strips whitespace and converts email to lowercase
    email = data.email.strip().lower()
    # Check whether a buyer or seller account already exists with the given email
    existing_buyer = supabase.table("buyer").select("*").eq("email", email).execute()
    existing_seller = supabase.table("seller").select("*").eq("email", email).execute()
    # If either a buyer or seller with the given email exists, prompt user to login instead
    if existing_buyer.data or existing_seller.data:
        raise HTTPException(
            status_code=400,
            detail="An account with this email already exists."
        )
    # Create the new buyer
    buyer = {
        "user_id": str(uuid.uuid4()),
        "first_name": data.firstName,
        "last_name": data.lastName,
        "email": email,
        "budget": data.budget
    }
    # Adding and Checking if the buyer was successfully created
    res = supabase.table("buyer").insert(buyer).execute()
    if not res.data:
        raise HTTPException(
            status_code=500,
            detail="Failed to create account."
        )

    created = res.data[0]

    # Save favorite artist preference if selected
    if data.favorite_artist_id:
        supabase.table("buyer_follows_artist").insert(
            {"buyer_id": created["user_id"], "artist_id": data.favorite_artist_id}).execute()

    # Save favorite gallery preference if selected
    if data.favorite_gallery_id:
        supabase.table("buyer_favorites_gallery").insert(
            {"buyer_id": created["user_id"], "gallery_id": data.favorite_gallery_id}).execute()

    return {
        "role": "Buyer",
        "user_id": created["user_id"],
        "firstName": created.get("first_name"),
        "lastName": created.get("last_name"),
        "email": created["email"],
        "budget": created.get("budget", 5000.0)
    }


@app.get("/buyer/{user_id}")
def get_buyer(user_id: str):
    res = supabase.table("buyer").select("user_id, first_name, last_name, email").eq("user_id", user_id).execute()
    if not res.data:
        raise HTTPException(
            status_code=404,
            detail="Buyer not found."
        )
    return res.data[0] if res.data else None


@app.get("/seller/{user_id}")
def get_seller(user_id: str):
    res = supabase.table("seller").select("user_id, first_name, last_name, email").eq("user_id", user_id).execute()
    if not res.data:
        raise HTTPException(
            status_code=404,
            detail="Seller not found."
        )
    return res.data[0] if res.data else None


@app.get("/artists")
def get_artists():
    res = supabase.table("artist").select("*").execute()
    return res.data


@app.get("/galleries")
def get_galleries():
    res = supabase.table("gallery").select("*").execute()
    return res.data


@app.get("/buyer/{user_id}/follows_artist")
def get_buyer_follows_artist(user_id: str):
    res = supabase.table("buyer_follows_artist").select("artist_id").eq("buyer_id", user_id).execute()
    artist_ids = [row["artist_id"] for row in res.data] if res.data else []
    artist_names = supabase.table("artist").select("artist_name").in_("artist_id", artist_ids).execute()
    return artist_names.data


@app.get("/buyer/{user_id}/favorites_gallery")
def get_buyer_favorites_gallery(user_id: str):
    res = supabase.table("buyer_favorites_gallery").select("gallery_id").eq("buyer_id", user_id).execute()
    gallery_ids = [row["gallery_id"] for row in res.data] if res.data else []
    gallery_titles = supabase.table("gallery").select("gallery_title").in_("gallery_id", gallery_ids).execute()
    return gallery_titles.data


@app.get("/buyer/{user_id}/saved_artworks")
def get_buyer_saves_artworks(user_id: str):
    saved = supabase.table("buyer_saves_artwork").select("artwork_id").eq("buyer_id", user_id).execute()
    artwork_ids = [row["artwork_id"] for row in saved.data] if saved.data else []
    res = (supabase.table("artwork").select("*, artist(artist_name), gallery(gallery_title)").in_("artwork_id",
                                                                                                  artwork_ids).order(
        "title").execute())
    return [query_to_artwork(r) for r in res.data]


@app.get("/buyer/{user_id}/budget")
def get_buyer_budget(user_id: str):
    res = supabase.table("buyer").select("user_id, budget").eq("user_id", user_id).execute()
    return res.data


class BuyerProfileUpdate(BaseModel):
    first_name: str
    last_name: str
    email: str
    budget: float


@app.put("/buyer/{user_id}")
def update_buyer_profile(user_id: str, profile: BuyerProfileUpdate):
    try:
        res = supabase.table("buyer").update(
            {"first_name": profile.first_name.strip(), "last_name": profile.last_name.strip(),
             "email": profile.email.strip().lower(), "budget": profile.budget}).eq("user_id", user_id).execute()

        if res.data:
            return res.data[0]

        # Check whether the buyer exists.
        buyer_check = supabase.table("buyer").select("*").eq("user_id", user_id).limit(1).execute()

        if not buyer_check.data:
            raise HTTPException(
                status_code=404,
                detail="Buyer not found."
            )
        return buyer_check.data[0]
    except HTTPException:
        raise
    except Exception as e:
        print("Error updating buyer profile:", str(e))
        raise HTTPException(
            status_code=500,
            detail="Could not update buyer profile."
        )


class BuyerPreferencesUpdate(BaseModel):
    favorite_artists: list[str]
    favorite_galleries: list[str]


@app.put("/buyer/{user_id}/preferences")
def update_buyer_preferences(user_id: str, preferences: BuyerPreferencesUpdate):
    # Remove duplicates while preserving order
    artist_ids = list(dict.fromkeys(preferences.favorite_artists))
    gallery_ids = list(dict.fromkeys(preferences.favorite_galleries))
    supabase.table("buyer_follows_artist").delete().eq("buyer_id", user_id).execute()
    if artist_ids:
        supabase.table("buyer_follows_artist").insert([
            {
                "buyer_id": user_id,
                "artist_id": artist_id
            }
            for artist_id in artist_ids
        ]).execute()
    supabase.table("buyer_favorites_gallery").delete().eq("buyer_id", user_id).execute()
    if gallery_ids:
        supabase.table("buyer_favorites_gallery").insert([
            {
                "buyer_id": user_id,
                "gallery_id": gallery_id
            }
            for gallery_id in gallery_ids
        ]).execute()

    return {"message": "Buyer preferences updated successfully."}
