from sqlalchemy import Column, Integer, String, Date
from sqlalchemy.orm import relationship

from app.database import Base


class Trip(Base):
    __tablename__ = "trips"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(String, default="")
    start_date = Column(Date, nullable=True)
    end_date = Column(Date, nullable=True)
    travel_mode = Column(String, nullable=True)  # "car" or "plane"

    expenses = relationship(
        "Expense", back_populates="trip", cascade="all, delete-orphan"
    )
    accounts = relationship(
        "Account", back_populates="trip", cascade="all, delete-orphan"
    )
