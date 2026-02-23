from datetime import date

from pydantic import BaseModel


class TripCreate(BaseModel):
    name: str
    description: str = ""
    start_date: date | None = None
    end_date: date | None = None
    travel_mode: str | None = None  # "car" or "plane"


class TripUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    start_date: date | None = None
    end_date: date | None = None
    travel_mode: str | None = None


class TripRead(BaseModel):
    id: int
    name: str
    description: str
    start_date: date | None = None
    end_date: date | None = None
    travel_mode: str | None = None
    total_spent_eur: float = 0.0

    model_config = {"from_attributes": True}
