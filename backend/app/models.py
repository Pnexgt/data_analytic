from sqlalchemy import Column, String, Float, Integer, Boolean, DateTime
from sqlalchemy.sql import func
from app.database import Base

class Loan(Base):
    __tablename__ = "loans"

    id = Column(String, primary_key=True, index=True)
    borrower_name = Column(String, nullable=False)
    loan_amount = Column(Float, nullable=False)
    annual_income = Column(Float, nullable=False)
    interest_rate = Column(Float, nullable=False)
    term = Column(Integer, nullable=False)
    grade = Column(String, nullable=False, index=True)
    purpose = Column(String, nullable=False, index=True)
    state = Column(String, nullable=False)
    employment_length = Column(Integer, nullable=False)
    dti = Column(Float, nullable=False)
    credit_age = Column(Integer, nullable=False)
    default_probability = Column(Float, nullable=False)
    risk_category = Column(String, nullable=False, index=True)
    expected_loss = Column(Float, nullable=False)
    is_default = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
