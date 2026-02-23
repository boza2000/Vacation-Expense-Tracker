from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routers import trips, expenses, accounts
from app.services.currency import get_supported_currencies, get_exchange_rate


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create all tables on startup
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="Vacation Expense Tracker", lifespan=lifespan)

# CORS – allow the Vite dev server origin ttt
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(trips.router)
app.include_router(expenses.router)
app.include_router(accounts.router)


@app.get("/")
def root():
    return {"message": "Vacation Expense Tracker API"}


@app.get("/currencies")
async def currencies():
    return await get_supported_currencies()


@app.get("/convert")
async def convert(amount: float, currency: str):
    rate = await get_exchange_rate(currency)
    return {"rate": rate, "eur_amount": round(amount * rate, 2)}
