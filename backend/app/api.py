from collections import defaultdict

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from supabase import create_client, Client
from pydantic import BaseModel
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