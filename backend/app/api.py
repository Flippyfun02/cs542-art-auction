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

@app.get("/accounts/{user_id}")
async def get_tasks(user_id: str):
    data = supabase.table("account").select("*").eq("user_id", user_id).execute()
    return data.data