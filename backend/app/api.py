from collections import defaultdict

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
async def http_exception_handler(exc: HTTPException):
    return JSONResponse(status_code=exc.status_code, content={"error": exc.detail})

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
            q = q.in_("artist.origin", filters.origin)

        q = q.gte("year_made", filters.year_min).lte("year_made", filters.year_max)

        # column, desc = SORTS[filters.sort]
        # q = q.order(column, desc=desc)

        return q.execute().data
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": "Could not fetch artwork", "details": str(e)},
        )

@app.get("/artwork/<id>")
async def get_artwork_by_id(artwork_id: int):
    data = supabase.table("artwork").select("*").eq("artwork_id", artwork_id).limit(1).execute()
    return data.data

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