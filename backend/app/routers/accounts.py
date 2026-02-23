from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.dependencies import get_db
from app.models.account import Account
from app.models.user import User
from app.schemas.account import AccountCreate, AccountRead, AccountUpdate
from app.services.currency import get_exchange_rate
from app.services.auth import get_current_user

router = APIRouter(prefix="/accounts", tags=["accounts"])


@router.get("/", response_model=list[AccountRead])
def list_accounts(
    trip_id: int | None = None,
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    query = db.query(Account)
    if trip_id is not None:
        query = query.filter(Account.trip_id == trip_id)
    return query.all()


@router.post("/", response_model=AccountRead, status_code=201)
async def create_account(
    payload: AccountCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rate = await get_exchange_rate(payload.original_currency)
    account = Account(
        trip_id=payload.trip_id,
        account_name=payload.account_name,
        original_currency=payload.original_currency.upper(),
        start_amount_original=payload.start_amount_original,
        end_amount_original=payload.end_amount_original,
        start_amount_euro=round(payload.start_amount_original * rate, 2),
        end_amount_euro=round(payload.end_amount_original * rate, 2),
        exchange_rate=rate,
        description=payload.description,
        created_by=current_user.username,
    )
    db.add(account)
    db.commit()
    db.refresh(account)
    return account


@router.put("/{account_id}", response_model=AccountRead)
async def update_account(
    account_id: int,
    payload: AccountUpdate,
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    account = db.query(Account).filter(Account.id == account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    if payload.trip_id is not None:
        account.trip_id = payload.trip_id
    if payload.account_name is not None:
        account.account_name = payload.account_name
    if payload.description is not None:
        account.description = payload.description

    # Recalculate EUR amounts when currency or amounts change
    currency_changed = payload.original_currency is not None
    start_changed = payload.start_amount_original is not None
    end_changed = payload.end_amount_original is not None

    if currency_changed:
        account.original_currency = payload.original_currency.upper()
    if start_changed:
        account.start_amount_original = payload.start_amount_original
    if end_changed:
        account.end_amount_original = payload.end_amount_original

    if currency_changed or start_changed or end_changed:
        rate = await get_exchange_rate(account.original_currency)
        account.exchange_rate = rate
        account.start_amount_euro = round(account.start_amount_original * rate, 2)
        account.end_amount_euro = round(account.end_amount_original * rate, 2)

    db.commit()
    db.refresh(account)
    return account


@router.delete("/{account_id}", status_code=204)
def delete_account(
    account_id: int,
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    account = db.query(Account).filter(Account.id == account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    db.delete(account)
    db.commit()
