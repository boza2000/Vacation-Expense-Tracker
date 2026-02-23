from sqlalchemy import Column, Integer, String, Float, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


class Account(Base):
    __tablename__ = "accounts"

    id = Column(Integer, primary_key=True, index=True)
    trip_id = Column(Integer, ForeignKey("trips.id"), nullable=False)
    account_name = Column(String, nullable=False)
    start_amount_euro = Column(Float, nullable=False, default=0.0)
    end_amount_euro = Column(Float, nullable=False, default=0.0)
    description = Column(String, default="")

    trip = relationship("Trip", back_populates="accounts")
