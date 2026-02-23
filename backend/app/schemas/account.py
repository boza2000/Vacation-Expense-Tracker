from pydantic import BaseModel


class AccountCreate(BaseModel):
    trip_id: int
    account_name: str
    original_currency: str = "EUR"
    start_amount_original: float = 0.0
    end_amount_original: float = 0.0
    description: str = ""


class AccountUpdate(BaseModel):
    trip_id: int | None = None
    account_name: str | None = None
    original_currency: str | None = None
    start_amount_original: float | None = None
    end_amount_original: float | None = None
    description: str | None = None


class AccountRead(BaseModel):
    id: int
    trip_id: int
    account_name: str
    original_currency: str
    start_amount_original: float
    end_amount_original: float
    start_amount_euro: float
    end_amount_euro: float
    exchange_rate: float
    description: str
    created_by: str = ""

    model_config = {"from_attributes": True}
