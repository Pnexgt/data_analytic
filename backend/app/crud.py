from sqlalchemy.orm import Session
from sqlalchemy import func, or_, Integer
from app.models import Loan
from app.schemas import LoanCreate
from typing import Optional

def get_loan(db: Session, loan_id: str):
    return db.query(Loan).filter(Loan.id == loan_id).first()

def get_loans(
    db: Session, 
    skip: int = 0, 
    limit: int = 50,
    grade: Optional[str] = None,
    risk_category: Optional[str] = None,
    purpose: Optional[str] = None,
    search_query: Optional[str] = None,
    sort_by: str = "id",
    sort_order: str = "asc"
):
    query = db.query(Loan)
    
    if search_query:
        search = f"%{search_query}%"
        query = query.filter(
            or_(
                Loan.borrower_name.ilike(search),
                Loan.id.ilike(search),
                Loan.purpose.ilike(search)
            )
        )
    
    if grade:
        query = query.filter(Loan.grade == grade)
    if risk_category:
        query = query.filter(Loan.risk_category == risk_category)
    if purpose:
        query = query.filter(Loan.purpose == purpose)
    
    # Sort
    if hasattr(Loan, sort_by):
        order_column = getattr(Loan, sort_by)
        if sort_order.lower() == "desc":
            query = query.order_by(order_column.desc())
        else:
            query = query.order_by(order_column.asc())
    
    total = query.count()
    loans = query.offset(skip).limit(limit).all()
    
    return loans, total

def create_loan(db: Session, loan: LoanCreate):
    db_loan = Loan(
        id=loan.id,
        borrower_name=loan.borrower_name,
        loan_amount=loan.loan_amount,
        annual_income=loan.annual_income,
        interest_rate=loan.interest_rate,
        term=loan.term,
        grade=loan.grade,
        purpose=loan.purpose,
        state=loan.state,
        employment_length=loan.employment_length,
        dti=loan.dti,
        credit_age=loan.credit_age,
        default_probability=loan.default_probability,
        risk_category=loan.risk_category,
        expected_loss=loan.expected_loss,
        is_default=loan.is_default
    )
    db.add(db_loan)
    db.commit()
    db.refresh(db_loan)
    return db_loan

def update_loan(db: Session, loan_id: str, loan: LoanCreate):
    db_loan = db.query(Loan).filter(Loan.id == loan_id).first()
    if db_loan:
        for key, value in loan.model_dump(exclude={'id'}).items():
            setattr(db_loan, key, value)
        db.commit()
        db.refresh(db_loan)
    return db_loan

def delete_loan(db: Session, loan_id: str):
    db_loan = db.query(Loan).filter(Loan.id == loan_id).first()
    if db_loan:
        db.delete(db_loan)
        db.commit()
        return True
    return False

def get_portfolio_stats(db: Session):
    total_loans = db.query(func.count(Loan.id)).scalar()
    total_loan_amount = db.query(func.sum(Loan.loan_amount)).scalar() or 0
    total_expected_loss = db.query(func.sum(Loan.expected_loss)).scalar() or 0
    avg_interest_rate = db.query(func.avg(Loan.interest_rate)).scalar() or 0
    avg_risk_score = db.query(func.avg(Loan.default_probability)).scalar() or 0
    default_count = db.query(func.count(Loan.id)).filter(Loan.is_default == True).scalar()
    
    risk_distribution = {
        "low": db.query(func.count(Loan.id)).filter(Loan.risk_category == "Low").scalar(),
        "medium": db.query(func.count(Loan.id)).filter(Loan.risk_category == "Medium").scalar(),
        "high": db.query(func.count(Loan.id)).filter(Loan.risk_category == "High").scalar(),
    }
    
    return {
        "totalLoans": total_loans,
        "totalLoanAmount": round(total_loan_amount),
        "totalExpectedLoss": round(total_expected_loss),
        "avgInterestRate": round(avg_interest_rate, 2),
        "avgRiskScore": round(avg_risk_score, 2),
        "defaultRate": round((default_count / total_loans) * 100, 1) if total_loans > 0 else 0,
        "riskDistribution": risk_distribution
    }

def get_stats_by_purpose(db: Session):
    results = db.query(
        Loan.purpose,
        func.count(Loan.id).label('total'),
        func.sum(func.cast(Loan.is_default, Integer)).label('defaults')
    ).group_by(Loan.purpose).all()
    
    return [
        {
            "purpose": r.purpose.replace('_', ' ').title(),
            "defaultRate": round((r.defaults / r.total) * 100, 1) if r.total > 0 else 0,
            "count": r.total
        }
        for r in results
    ]

def get_stats_by_grade(db: Session):
    grades = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
    stats = []
    
    for grade in grades:
        result = db.query(
            func.count(Loan.id).label('total'),
            func.sum(func.cast(Loan.is_default, Integer)).label('defaults'),
            func.avg(Loan.default_probability).label('avg_prob')
        ).filter(Loan.grade == grade).first()
        
        stats.append({
            "grade": grade,
            "defaultRate": round((result.defaults / result.total) * 100, 1) if result.total and result.total > 0 else 0,
            "avgProbability": round(result.avg_prob * 100, 1) if result.avg_prob else 0,
            "count": result.total or 0
        })
    
    return stats
