from sqlalchemy import Column, Integer, String, Float, Date, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


class Expense(Base):
    __tablename__ = "expenses"

    id = Column(Integer, primary_key=True, index=True)
    trip_id = Column(Integer, ForeignKey("trips.id"), nullable=False)
    date = Column(Date, nullable=False)
    description = Column(String, default="")
    category = Column(
        String, nullable=False
    )  # Transport, Food, Accommodation, Activities, Shopping, Misc
    original_amount = Column(Float, nullable=False)
    original_currency = Column(String, nullable=False, default="EUR")
    euro_equivalent = Column(Float, nullable=False)
    exchange_rate = Column(Float, nullable=False, default=1.0)
    created_by = Column(String, default="")

    trip = relationship("Trip", back_populates="expenses")
