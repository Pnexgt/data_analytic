from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from app.database import get_db
from app.ml.predict import predict_default_probability, calculate_risk_category, calculate_expected_loss

router = APIRouter(prefix="/api/predictions", tags=["predictions"])

class PredictionRequest(BaseModel):
    loan_amount: float = Field(..., alias="loanAmount")
    annual_income: float = Field(..., alias="annualIncome")
    interest_rate: float = Field(..., alias="interestRate")
    term: int
    grade: str
    purpose: str
    employment_length: int = Field(..., alias="employmentLength")
    dti: float
    credit_age: int = Field(..., alias="creditAge")

    class Config:
        populate_by_name = True

class PredictionResponse(BaseModel):
    default_probability: float = Field(..., alias="defaultProbability")
    risk_category: str = Field(..., alias="riskCategory")
    expected_loss: float = Field(..., alias="expectedLoss")
    
    class Config:
        populate_by_name = True

@router.post("/predict", response_model=PredictionResponse)
def predict_loan_default(request: PredictionRequest):
    """
    Predict default probability and risk for a loan application.
    """
    loan_features = request.model_dump()
    
    # Get prediction from ML model
    default_prob = predict_default_probability(loan_features)
    risk_category = calculate_risk_category(default_prob)
    expected_loss = calculate_expected_loss(request.loan_amount, default_prob)
    
    return {
        "defaultProbability": round(default_prob, 2),
        "riskCategory": risk_category,
        "expectedLoss": expected_loss
    }
