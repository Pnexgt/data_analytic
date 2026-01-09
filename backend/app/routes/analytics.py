from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas import (
    PortfolioStats, PurposeStats, GradeStats, 
    IncomeRiskStats, RiskDistribution, TimeSeriesData, FeatureImportance
)
from app import crud
import random

router = APIRouter(prefix="/api/stats", tags=["analytics"])

@router.get("/portfolio", response_model=PortfolioStats)
def get_portfolio_stats(db: Session = Depends(get_db)):
    return crud.get_portfolio_stats(db)

@router.get("/by-purpose", response_model=list[PurposeStats])
def get_stats_by_purpose(db: Session = Depends(get_db)):
    return crud.get_stats_by_purpose(db)

@router.get("/by-grade", response_model=list[GradeStats])
def get_stats_by_grade(db: Session = Depends(get_db)):
    return crud.get_stats_by_grade(db)

@router.get("/income-vs-risk", response_model=list[IncomeRiskStats])
def get_income_vs_risk(db: Session = Depends(get_db)):
    from sqlalchemy import func, case
    from app.models import Loan
    
    brackets = [
        {"min": 0, "max": 40000, "label": "<$40K"},
        {"min": 40000, "max": 60000, "label": "$40-60K"},
        {"min": 60000, "max": 80000, "label": "$60-80K"},
        {"min": 80000, "max": 100000, "label": "$80-100K"},
        {"min": 100000, "max": 150000, "label": "$100-150K"},
        {"min": 150000, "max": 999999999, "label": ">$150K"},
    ]
    
    results = []
    for bracket in brackets:
        result = db.query(
            func.count(Loan.id).label('count'),
            func.avg(Loan.default_probability).label('avg_risk')
        ).filter(
            Loan.annual_income >= bracket["min"],
            Loan.annual_income < bracket["max"]
        ).first()
        
        results.append({
            "bracket": bracket["label"],
            "avgRisk": round(result.avg_risk * 100, 1) if result.avg_risk else 0,
            "count": result.count or 0
        })
    
    return results

@router.get("/risk-distribution", response_model=list[RiskDistribution])
def get_risk_distribution(db: Session = Depends(get_db)):
    from sqlalchemy import func
    from app.models import Loan
    
    buckets = []
    for i in range(20):
        min_val = i * 0.05
        max_val = (i + 1) * 0.05
        
        count = db.query(func.count(Loan.id)).filter(
            Loan.default_probability >= min_val,
            Loan.default_probability < max_val
        ).scalar()
        
        buckets.append({
            "range": f"{i * 5}-{(i + 1) * 5}%",
            "count": count
        })
    
    return buckets

@router.get("/time-series", response_model=list[TimeSeriesData])
def get_time_series():
    months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    return [
        {
            "month": month,
            "applications": 80 + int(random.random() * 60),
            "approvals": 60 + int(random.random() * 40),
            "defaults": 3 + int(random.random() * 8),
            "defaultRate": 4 + random.random() * 4
        }
        for month in months
    ]

@router.get("/feature-importance", response_model=list[FeatureImportance])
def get_feature_importance():
    return [
        {"feature": "Credit Grade", "importance": 0.28, "direction": "negative"},
        {"feature": "Loan-to-Income Ratio", "importance": 0.22, "direction": "negative"},
        {"feature": "DTI Ratio", "importance": 0.15, "direction": "negative"},
        {"feature": "Interest Rate", "importance": 0.12, "direction": "negative"},
        {"feature": "Employment Length", "importance": 0.08, "direction": "positive"},
        {"feature": "Credit Age", "importance": 0.06, "direction": "positive"},
        {"feature": "Annual Income", "importance": 0.05, "direction": "positive"},
        {"feature": "Loan Amount", "importance": 0.04, "direction": "neutral"},
    ]
