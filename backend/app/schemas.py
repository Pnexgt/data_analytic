from pydantic import BaseModel, Field
from typing import Literal, Optional
from datetime import datetime

class LoanInput(BaseModel):
    """Simplified schema for creating new loans - predictions will be auto-calculated."""
    borrower_name: str = Field(..., alias="borrowerName")
    loan_amount: float = Field(..., gt=0, alias="loanAmount")
    annual_income: float = Field(..., gt=0, alias="annualIncome")
    interest_rate: float = Field(..., gt=0, alias="interestRate")
    term: int = Field(..., ge=12, le=60)
    grade: str = Field(..., pattern="^[A-G]$")
    purpose: str
    state: str = "CA"  # Default state
    employment_length: int = Field(..., ge=0, alias="employmentLength")
    dti: float = Field(..., ge=0)
    credit_age: int = Field(..., ge=0, alias="creditAge")

    class Config:
        populate_by_name = True

class LoanBase(BaseModel):
    borrower_name: str = Field(..., alias="borrowerName")
    loan_amount: float = Field(..., alias="loanAmount")
    annual_income: float = Field(..., alias="annualIncome")
    interest_rate: float = Field(..., alias="interestRate")
    term: int
    grade: str
    purpose: str
    state: str
    employment_length: int = Field(..., alias="employmentLength")
    dti: float
    credit_age: int = Field(..., alias="creditAge")
    default_probability: float = Field(..., alias="defaultProbability")
    risk_category: Literal["Low", "Medium", "High"] = Field(..., alias="riskCategory")
    expected_loss: float = Field(..., alias="expectedLoss")
    is_default: bool = Field(default=False, alias="isDefault")

    class Config:
        populate_by_name = True

class LoanCreate(LoanBase):
    id: str

class LoanResponse(LoanBase):
    id: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True
        populate_by_name = True

class LoanListResponse(BaseModel):
    loans: list[LoanResponse]
    pagination: dict

class PortfolioStats(BaseModel):
    total_loans: int = Field(..., alias="totalLoans")
    total_loan_amount: float = Field(..., alias="totalLoanAmount")
    total_expected_loss: float = Field(..., alias="totalExpectedLoss")
    avg_interest_rate: float = Field(..., alias="avgInterestRate")
    avg_risk_score: float = Field(..., alias="avgRiskScore")
    default_rate: float = Field(..., alias="defaultRate")
    risk_distribution: dict = Field(..., alias="riskDistribution")

    class Config:
        populate_by_name = True

class PurposeStats(BaseModel):
    purpose: str
    default_rate: float = Field(..., alias="defaultRate")
    count: int

    class Config:
        populate_by_name = True

class GradeStats(BaseModel):
    grade: str
    default_rate: float = Field(..., alias="defaultRate")
    avg_probability: float = Field(..., alias="avgProbability")
    count: int

    class Config:
        populate_by_name = True

class IncomeRiskStats(BaseModel):
    bracket: str
    avg_risk: float = Field(..., alias="avgRisk")
    count: int

    class Config:
        populate_by_name = True

class RiskDistribution(BaseModel):
    range: str
    count: int

class TimeSeriesData(BaseModel):
    month: str
    applications: int
    approvals: int
    defaults: int
    default_rate: float = Field(..., alias="defaultRate")

    class Config:
        populate_by_name = True

class FeatureImportance(BaseModel):
    feature: str
    importance: float
    direction: str
