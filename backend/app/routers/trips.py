from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.dependencies import get_db
from app.models.trip import Trip
from app.models.expense import Expense
from app.models.account import Account
from app.models.user import User
from app.schemas.trip import TripCreate, TripRead, TripUpdate
from app.services.auth import get_current_user

router = APIRouter(prefix="/trips", tags=["trips"])


@router.get("/", response_model=list[TripRead])
def list_trips(
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    trips = db.query(Trip).all()
    result = []
    for trip in trips:
        # Type 1: sum of expense euro equivalents
        expenses_total = (
            db.query(func.coalesce(func.sum(Expense.euro_equivalent), 0.0))
            .filter(Expense.trip_id == trip.id)
            .scalar()
        )
        # Type 2: sum of abs(start - end) for each account
        accounts_total = (
            db.query(
                func.coalesce(
                    func.sum(
                        func.abs(Account.start_amount_euro - Account.end_amount_euro)
                    ),
                    0.0,
                )
            )
            .filter(Account.trip_id == trip.id)
            .scalar()
        )
        total = expenses_total + accounts_total
        result.append(
            TripRead(
                id=trip.id,
                name=trip.name,
                description=trip.description,
                start_date=trip.start_date,
                end_date=trip.end_date,
                travel_mode=trip.travel_mode,
                total_spent_eur=round(total, 2),
            )
        )
    return result


@router.post("/", response_model=TripRead, status_code=201)
def create_trip(
    payload: TripCreate,
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    trip = Trip(
        name=payload.name,
        description=payload.description,
        start_date=payload.start_date,
        end_date=payload.end_date,
        travel_mode=payload.travel_mode,
    )
    db.add(trip)
    db.commit()
    db.refresh(trip)
    return TripRead(
        id=trip.id,
        name=trip.name,
        description=trip.description,
        start_date=trip.start_date,
        end_date=trip.end_date,
        travel_mode=trip.travel_mode,
        total_spent_eur=0.0,
    )


@router.put("/{trip_id}", response_model=TripRead)
def update_trip(
    trip_id: int,
    payload: TripUpdate,
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    trip = db.query(Trip).filter(Trip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    if payload.name is not None:
        trip.name = payload.name
    if payload.description is not None:
        trip.description = payload.description
    if payload.start_date is not None:
        trip.start_date = payload.start_date
    if payload.end_date is not None:
        trip.end_date = payload.end_date
    if payload.travel_mode is not None:
        trip.travel_mode = payload.travel_mode
    db.commit()
    db.refresh(trip)
    expenses_total = (
        db.query(func.coalesce(func.sum(Expense.euro_equivalent), 0.0))
        .filter(Expense.trip_id == trip.id)
        .scalar()
    )
    accounts_total = (
        db.query(
            func.coalesce(
                func.sum(
                    func.abs(Account.start_amount_euro - Account.end_amount_euro)
                ),
                0.0,
            )
        )
        .filter(Account.trip_id == trip.id)
        .scalar()
    )
    return TripRead(
        id=trip.id,
        name=trip.name,
        description=trip.description,
        start_date=trip.start_date,
        end_date=trip.end_date,
        travel_mode=trip.travel_mode,
        total_spent_eur=round(expenses_total + accounts_total, 2),
    )


@router.delete("/{trip_id}", status_code=204)
def delete_trip(
    trip_id: int,
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    trip = db.query(Trip).filter(Trip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    db.delete(trip)
    db.commit()
