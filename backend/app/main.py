from contextlib import asynccontextmanager

from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine, SessionLocal
from app.models.user import User
from app.routers import trips, expenses, accounts, auth, users
from app.services.currency import get_supported_currencies, get_exchange_rate
from app.services.auth import hash_password, get_current_user


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create all tables on startup
    Base.metadata.create_all(bind=engine)
    # Seed default admin user if users table is empty
    db = SessionLocal()
    try:
        if db.query(User).count() == 0:
            admin = User(
                username="admin",
                hashed_password=hash_password("admin123"),
            )
            db.add(admin)
            db.commit()
            print("✔ Seeded default user: admin / admin123")
    finally:
        db.close()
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

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(trips.router)
app.include_router(expenses.router)
app.include_router(accounts.router)


@app.get("/")
def root():
    return {"message": "Vacation Expense Tracker API"}


@app.get("/currencies")
async def currencies(_current_user: User = Depends(get_current_user)):
    return await get_supported_currencies()


@app.get("/convert")
async def convert(
    amount: float,
    currency: str,
    _current_user: User = Depends(get_current_user),
):
    rate = await get_exchange_rate(currency)
    return {"rate": rate, "eur_amount": round(amount * rate, 2)}
