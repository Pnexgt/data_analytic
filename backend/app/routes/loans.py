from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database import get_db
from app.schemas import LoanResponse, LoanCreate, LoanListResponse, LoanInput
from app import crud

router = APIRouter(prefix="/api/loans", tags=["loans"])

@router.get("/", response_model=LoanListResponse)
def list_loans(
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=5000),
    grade: Optional[str] = None,
    riskCategory: Optional[str] = None,
    purpose: Optional[str] = None,
    search: Optional[str] = None,
    sortBy: str = "id",
    sortOrder: str = "asc",
    db: Session = Depends(get_db)
):
    skip = (page - 1) * limit
    loans, total = crud.get_loans(
        db, 
        skip=skip, 
        limit=limit,
        grade=grade,
        risk_category=riskCategory,
        purpose=purpose,
        search_query=search,
        sort_by=sortBy,
        sort_order=sortOrder
    )
    
    return {
        "loans": loans,
        "pagination": {
            "page": page,
            "limit": limit,
            "total": total,
            "totalPages": (total + limit - 1) // limit
        }
    }

@router.get("/{loan_id}", response_model=LoanResponse)
def get_loan(loan_id: str, db: Session = Depends(get_db)):
    loan = crud.get_loan(db, loan_id)
    if not loan:
        raise HTTPException(status_code=404, detail="Loan not found")
    return loan

@router.post("/", response_model=LoanResponse, status_code=201)
def create_loan(loan_input: LoanInput, db: Session = Depends(get_db)):
    """
    Create a new loan with automatic ML-powered risk prediction.
    
    This endpoint accepts basic loan information and automatically:
    - Generates a unique loan ID
    - Predicts default probability using ML model
    - Calculates risk category (Low/Medium/High)
    - Computes expected loss
    """
    from app.ml.predict import predict_default_probability, calculate_risk_category, calculate_expected_loss
    import uuid
    
    # Generate unique loan ID
    loan_id = f"LN{str(uuid.uuid4().int)[:6]}"
    
    # Ensure uniqueness
    while crud.get_loan(db, loan_id):
        loan_id = f"LN{str(uuid.uuid4().int)[:6]}"
    
    # Prepare features for ML prediction
    loan_features = {
        'loan_amount': loan_input.loan_amount,
        'annual_income': loan_input.annual_income,
        'interest_rate': loan_input.interest_rate,
        'term': loan_input.term,
        'grade': loan_input.grade,
        'purpose': loan_input.purpose,
        'employment_length': loan_input.employment_length,
        'dti': loan_input.dti,
        'credit_age': loan_input.credit_age
    }
    
    # ML Predictions
    default_probability = predict_default_probability(loan_features)
    risk_category = calculate_risk_category(default_probability)
    expected_loss = calculate_expected_loss(loan_input.loan_amount, default_probability)
    
    # Create loan with predictions
    loan_data = LoanCreate(
        id=loan_id,
        borrower_name=loan_input.borrower_name,
        loan_amount=loan_input.loan_amount,
        annual_income=loan_input.annual_income,
        interest_rate=loan_input.interest_rate,
        term=loan_input.term,
        grade=loan_input.grade,
        purpose=loan_input.purpose,
        state=loan_input.state,
        employment_length=loan_input.employment_length,
        dti=loan_input.dti,
        credit_age=loan_input.credit_age,
        default_probability=default_probability,
        risk_category=risk_category,
        expected_loss=expected_loss,
        is_default=False
    )
    
    return crud.create_loan(db, loan_data)

@router.put("/{loan_id}", response_model=LoanResponse)
def update_loan(loan_id: str, loan: LoanCreate, db: Session = Depends(get_db)):
    db_loan = crud.update_loan(db, loan_id, loan)
    if not db_loan:
        raise HTTPException(status_code=404, detail="Loan not found")
    return db_loan

@router.delete("/{loan_id}")
def delete_loan(loan_id: str, db: Session = Depends(get_db)):
    success = crud.delete_loan(db, loan_id)
    if not success:
        raise HTTPException(status_code=404, detail="Loan not found")
    return {"message": "Loan deleted successfully"}
