"""
ML Prediction Module for Loan Default Risk

This module provides ML-powered prediction of loan default probability.
It loads a trained model and provides clean, reusable functions for FastAPI endpoints.
"""

import os
import logging
from typing import Dict, Optional
import numpy as np

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Global model cache (singleton pattern)
_model = None
_model_loaded = False


def load_model():
    """
    Load the trained ML model using joblib.
    Uses caching to avoid reloading on every prediction.
    
    Returns:
        Trained model object or None if loading fails
    """
    global _model, _model_loaded
    
    # Return cached model if already loaded
    if _model_loaded:
        return _model
    
    try:
        import joblib
        
        # Get model path (relative to this file)
        current_dir = os.path.dirname(os.path.abspath(__file__))
        model_path = os.path.join(current_dir, 'model.pkl')
        
        # Try .pkl first, then .pk1 (alternative extension)
        if not os.path.exists(model_path):
            model_path = os.path.join(current_dir, 'model.pk1')
        
        if not os.path.exists(model_path):
            logger.warning(f"Model file not found at {model_path}. Using rule-based fallback.")
            _model_loaded = True
            _model = None
            return None
        
        # Load the model
        logger.info(f"Loading ML model from {model_path}")
        _model = joblib.load(model_path)
        _model_loaded = True
        logger.info("ML model loaded successfully")
        
        return _model
        
    except ImportError:
        logger.warning("joblib not installed. Using rule-based fallback. Install with: pip install joblib")
        _model_loaded = True
        _model = None
        return None
        
    except Exception as e:
        logger.error(f"Error loading model: {str(e)}. Using rule-based fallback.")
        _model_loaded = True
        _model = None
        return None


def predict_default_probability(loan_features: Dict) -> float:
    """
    Predict default probability for a loan using ML model.
    
    Attempts to use trained ML model first, falls back to rule-based prediction
    if model is unavailable.
    
    Args:
        loan_features: Dictionary containing loan features:
            - loan_amount: Loan amount in dollars
            - annual_income: Borrower's annual income
            - dti: Debt-to-income ratio
            - interest_rate: Loan interest rate (%)
            - grade: Credit grade (A-G)
            - purpose: Loan purpose
            - employment_length: Years employed
            - credit_age: Credit history age in years
            - term: Loan term in months
    
    Returns:
        Predicted default probability as a float between 0.0 and 1.0
        
    Example:
        >>> features = {
        ...     'loan_amount': 25000,
        ...     'annual_income': 75000,
        ...     'dti': 20.5,
        ...     'interest_rate': 7.5
        ... }
        >>> prob = predict_default_probability(features)
        >>> print(f"Default probability: {prob:.2%}")
    """
    
    # Extract key features with defaults
    loan_amount = loan_features.get('loan_amount', 0)
    annual_income = loan_features.get('annual_income', 1)
    dti = loan_features.get('dti', 0)
    interest_rate = loan_features.get('interest_rate', 0)
    grade = loan_features.get('grade', 'C')
    purpose = loan_features.get('purpose', 'other')
    employment_length = loan_features.get('employment_length', 0)
    credit_age = loan_features.get('credit_age', 0)
    term = loan_features.get('term', 36)
    
    # Try to load and use ML model
    model = load_model()
    
    if model is not None:
        try:
            # Prepare features for model prediction
            # NOTE: Feature order must match training data
            features_array = np.array([[
                loan_amount,
                annual_income,
                interest_rate,
                term,
                employment_length,
                dti,
                credit_age
            ]])
            
            # Get prediction
            prediction = model.predict_proba(features_array)[0][1]  # Probability of class 1 (default)
            
            # Ensure probability is in valid range
            probability = float(np.clip(prediction, 0.01, 0.99))
            
            logger.info(f"ML prediction: {probability:.2%} for loan amount ${loan_amount:,.2f}")
            return probability
            
        except Exception as e:
            logger.error(f"Error during ML prediction: {str(e)}. Falling back to rule-based.")
            # Fall through to rule-based prediction
    
    # Fallback: Rule-based prediction
    logger.info("Using rule-based prediction fallback")
    
    grade_mapping = {
        'A': 0.05, 'B': 0.10, 'C': 0.15, 
        'D': 0.25, 'E': 0.35, 'F': 0.45, 'G': 0.55
    }
    base_prob = grade_mapping.get(grade, 0.20)
    
    # Adjust based on loan-to-income ratio and DTI
    loan_income_ratio = loan_amount / annual_income if annual_income > 0 else 1
    prob = base_prob + (loan_income_ratio * 0.3) + (dti / 100)
    
    # Ensure probability is in valid range
    probability = float(np.clip(prob, 0.01, 0.99))
    
    return probability


def calculate_risk_category(probability: float) -> str:
    """
    Calculate risk category based on default probability.
    
    Args:
        probability: Default probability (0.0 to 1.0)
    
    Returns:
        Risk category: "Low", "Medium", or "High"
        
    Risk Thresholds:
        - Low: ≤ 15%
        - Medium: 15% - 40%
        - High: > 40%
    """
    if probability <= 0.15:
        return "Low"
    elif probability <= 0.40:
        return "Medium"
    else:
        return "High"


def calculate_expected_loss(loan_amount: float, default_probability: float, lgd: float = 0.6) -> float:
    """
    Calculate expected loss for a loan.
    
    Expected Loss = Loan Amount × Default Probability × Loss Given Default (LGD)
    
    Args:
        loan_amount: The loan amount in dollars
        default_probability: Probability of default (0.0 to 1.0)
        lgd: Loss Given Default - percentage of loan lost if default occurs (default: 0.6 = 60%)
    
    Returns:
        Expected loss amount in dollars, rounded to 2 decimal places
        
    Example:
        >>> expected_loss = calculate_expected_loss(25000, 0.20, 0.6)
        >>> print(f"Expected loss: ${expected_loss:,.2f}")
        Expected loss: $3,000.00
    """
    return round(loan_amount * default_probability * lgd, 2)


def get_model_info() -> Dict[str, any]:
    """
    Get information about the loaded model.
    
    Returns:
        Dictionary with model metadata, or None if no model loaded
    """
    model = load_model()
    
    if model is None:
        return {
            "model_loaded": False,
            "model_type": "rule_based_fallback",
            "message": "Using rule-based prediction"
        }
    
    return {
        "model_loaded": True,
        "model_type": type(model).__name__,
        "message": "ML model loaded successfully"
    }

