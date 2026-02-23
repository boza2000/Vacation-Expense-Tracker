from datetime import date as date_type
from typing import Optional

from pydantic import BaseModel


class ExpenseCreate(BaseModel):
    trip_id: int
    date: date_type
    description: str = ""
    category: str
    original_amount: float
    original_currency: str = "EUR"
    euro_equivalent: Optional[float] = None
    exchange_rate: Optional[float] = None


class ExpenseUpdate(BaseModel):
    trip_id: Optional[int] = None
    date: Optional[date_type] = None
    description: Optional[str] = None
    category: Optional[str] = None
    original_amount: Optional[float] = None
    original_currency: Optional[str] = None
    euro_equivalent: Optional[float] = None
    exchange_rate: Optional[float] = None


class ExpenseRead(BaseModel):
    id: int
    trip_id: int
    date: date_type
    description: str
    category: str
    original_amount: float
    original_currency: str
    euro_equivalent: float
    exchange_rate: float
    created_by: str = ""

    model_config = {"from_attributes": True}
