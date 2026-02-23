from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.dependencies import get_db
from app.models.expense import Expense
from app.models.user import User
from app.schemas.expense import ExpenseCreate, ExpenseRead, ExpenseUpdate
from app.services.currency import get_exchange_rate
from app.services.auth import get_current_user

router = APIRouter(prefix="/expenses", tags=["expenses"])


@router.get("/", response_model=list[ExpenseRead])
def list_expenses(
    trip_id: int | None = None,
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    query = db.query(Expense)
    if trip_id is not None:
        query = query.filter(Expense.trip_id == trip_id)
    return query.all()


@router.post("/", response_model=ExpenseRead, status_code=201)
async def create_expense(
    payload: ExpenseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rate = payload.exchange_rate
    euro_equiv = payload.euro_equivalent

    if rate is None or euro_equiv is None:
        rate = await get_exchange_rate(payload.original_currency)
        euro_equiv = round(payload.original_amount * rate, 2)

    expense = Expense(
        trip_id=payload.trip_id,
        date=payload.date,
        description=payload.description,
        category=payload.category,
        original_amount=payload.original_amount,
        original_currency=payload.original_currency.upper(),
        euro_equivalent=euro_equiv,
        exchange_rate=rate,
        created_by=current_user.username,
    )
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return expense


@router.put("/{expense_id}", response_model=ExpenseRead)
async def update_expense(
    expense_id: int,
    payload: ExpenseUpdate,
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    expense = db.query(Expense).filter(Expense.id == expense_id).first()
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")

    if payload.trip_id is not None:
        expense.trip_id = payload.trip_id
    if payload.date is not None:
        expense.date = payload.date
    if payload.description is not None:
        expense.description = payload.description
    if payload.category is not None:
        expense.category = payload.category

    # If amount or currency changed, recalculate conversion
    amount_changed = payload.original_amount is not None
    currency_changed = payload.original_currency is not None
    if amount_changed or currency_changed:
        if payload.original_amount is not None:
            expense.original_amount = payload.original_amount
        if payload.original_currency is not None:
            expense.original_currency = payload.original_currency.upper()
        rate = await get_exchange_rate(expense.original_currency)
        expense.exchange_rate = rate
        expense.euro_equivalent = round(expense.original_amount * rate, 2)
    elif payload.euro_equivalent is not None:
        expense.euro_equivalent = payload.euro_equivalent
    if payload.exchange_rate is not None and not amount_changed and not currency_changed:
        expense.exchange_rate = payload.exchange_rate

    db.commit()
    db.refresh(expense)
    return expense


@router.delete("/{expense_id}", status_code=204)
def delete_expense(
    expense_id: int,
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    expense = db.query(Expense).filter(Expense.id == expense_id).first()
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    db.delete(expense)
    db.commit()
