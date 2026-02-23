from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.dependencies import get_db
from app.models.account import Account
from app.schemas.account import AccountCreate, AccountRead, AccountUpdate

router = APIRouter(prefix="/accounts", tags=["accounts"])


@router.get("/", response_model=list[AccountRead])
def list_accounts(trip_id: int | None = None, db: Session = Depends(get_db)):
    query = db.query(Account)
    if trip_id is not None:
        query = query.filter(Account.trip_id == trip_id)
    return query.all()


@router.post("/", response_model=AccountRead, status_code=201)
def create_account(payload: AccountCreate, db: Session = Depends(get_db)):
    account = Account(
        trip_id=payload.trip_id,
        account_name=payload.account_name,
        start_amount_euro=payload.start_amount_euro,
        end_amount_euro=payload.end_amount_euro,
        description=payload.description,
    )
    db.add(account)
    db.commit()
    db.refresh(account)
    return account


@router.put("/{account_id}", response_model=AccountRead)
def update_account(account_id: int, payload: AccountUpdate, db: Session = Depends(get_db)):
    account = db.query(Account).filter(Account.id == account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    if payload.trip_id is not None:
        account.trip_id = payload.trip_id
    if payload.account_name is not None:
        account.account_name = payload.account_name
    if payload.start_amount_euro is not None:
        account.start_amount_euro = payload.start_amount_euro
    if payload.end_amount_euro is not None:
        account.end_amount_euro = payload.end_amount_euro
    if payload.description is not None:
        account.description = payload.description
    db.commit()
    db.refresh(account)
    return account


@router.delete("/{account_id}", status_code=204)
def delete_account(account_id: int, db: Session = Depends(get_db)):
    account = db.query(Account).filter(Account.id == account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    db.delete(account)
    db.commit()
