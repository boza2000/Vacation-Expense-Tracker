from pydantic import BaseModel


class AccountCreate(BaseModel):
    trip_id: int
    account_name: str
    start_amount_euro: float = 0.0
    end_amount_euro: float = 0.0
    description: str = ""


class AccountUpdate(BaseModel):
    trip_id: int | None = None
    account_name: str | None = None
    start_amount_euro: float | None = None
    end_amount_euro: float | None = None
    description: str | None = None


class AccountRead(BaseModel):
    id: int
    trip_id: int
    account_name: str
    start_amount_euro: float
    end_amount_euro: float
    description: str

    model_config = {"from_attributes": True}
