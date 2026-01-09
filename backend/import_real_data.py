# Import real loan dataset into database
import pandas as pd
import sys
from sqlalchemy.orm import Session
from app.database import SessionLocal, engine
from app.models import Base, Loan
import random

# Grade mapping based on credit score
def get_grade_from_credit_score(score):
    if score >= 800: return 'A'
    elif score >= 740: return 'B'
    elif score >= 670: return 'C'
    elif score >= 580: return 'D'
    elif score >= 500: return 'E'
    elif score >= 420: return 'F'
    else: return 'G'

def calculate_risk_category(default_prob):
    if default_prob <= 0.15:
        return "Low"
    elif default_prob <= 0.40:
        return "Medium"
    else:
        return "High"

def import_real_dataset():
    print("📊 Starting real dataset import...\n")
    
    # Load CSV
    print("Loading CSV file...")
    df = pd.read_csv('data/Loan_Default1.csv')
    print(f"✓ Loaded {len(df):,} records from CSV\n")
    
    # Show columns
    print("Columns in dataset:")
    print(df.columns.tolist())
    print(f"\nDataset shape: {df.shape}\n")
    
    # Create database tables
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        # Clear existing data
        print("Clearing existing data...")
        db.query(Loan).delete()
        db.commit()
        print("✓ Cleared old data\n")
        
        # Sample down to 1000 records for faster loading (you can adjust this)
        print("Sampling 1000 records for initial load...")
        df_sample = df.sample(n=min(1000, len(df)), random_state=42)
        
        # Process and insert loans
        loans = []
        purposes = ['debt_consolidation', 'credit_card', 'home_improvement', 'major_purchase', 
                   'small_business', 'car', 'medical', 'wedding', 'vacation']
        states = ['CA', 'TX', 'NY', 'FL', 'IL', 'PA', 'OH', 'GA', 'NC', 'MI']
        
        print("Processing records...")
        for idx, row in df_sample.iterrows():
            try:
                # Helper function to convert Yes/No to boolean
                def yes_no_to_int(val):
                    if pd.isna(val):
                        return 0
                    return 1 if str(val).strip().lower() in ['yes', '1', 'true'] else 0
                
                # Map CSV columns to our model with safe type conversion
                loan_id = str(row.get('ID', f'LOAN{idx:06d}'))
                age = int(row.get('age', 30))
                income = float(row.get('income', 50000))
                loan_amount = float(row.get('loan_limit', 15000))
                credit_score = int(row.get('Credit_Score', 650))
                months_employed = int(row.get('loan_term', 36))  # Using loan_term as employment proxy
                credit_lines = int(row.get('Upfront_charges', 5) / 100)  # Estimate from upfront charges
                interest_rate = float(row.get('rate_of_interest', 12.0))
                loan_term = int(row.get('loan_term', 36))
                dti_ratio = float(row.get('dtir1', 20.0))
                has_mortgage = 1 if row.get('property_value', 0) > 0 else 0
                has_dependents = 1 if row.get('Security_Type', '').lower() == 'secured' else 0
                has_cosigner = 0  # Not in dataset
                is_default = 1 if str(row.get('Status', 'Active')).lower() != 'active' else 0
                
                # Calculate derived fields
                grade = get_grade_from_credit_score(credit_score)
                employment_years = months_employed // 12
                
                # Estimate default probability
                # Simple heuristic based on credit score, DTI, and historical default
                base_prob = 1 - (credit_score / 850)  # Lower score = higher risk
                dti_factor = dti_ratio / 100
                default_probability = min(0.95, max(0.01, base_prob * 0.5 + dti_factor * 0.3 + (0.2 if is_default else 0)))
                default_probability = round(default_probability, 2)
                
                risk_category = calculate_risk_category(default_probability)
                expected_loss = round(loan_amount * default_probability * 0.6, 2)
                
                loan = Loan(
                    id=loan_id[:50],  # Truncate if too long
                    borrower_name=f"Borrower {idx}",
                    loan_amount=loan_amount,
                    annual_income=income,
                    interest_rate=interest_rate,
                    term=loan_term,
                    grade=grade,
                    purpose=random.choice(purposes),
                    state=random.choice(states),
                    employment_length=employment_years,
                    dti=dti_ratio,
                    credit_age=max(1, credit_lines * 2),  # Estimate credit age
                    default_probability=default_probability,
                    risk_category=risk_category,
                    expected_loss=expected_loss,
                    is_default=bool(is_default)
                )
                loans.append(loan)
                
                if len(loans) % 100 == 0:
                    print(f"  Processed {len(loans)} records...")
                    
            except Exception as e:
                print(f"  Skipping row {idx} due to error: {e}")
                continue

        
        # Bulk insert
        print(f"\nInserting {len(loans)} records into database...")
        db.bulk_save_objects(loans)
        db.commit()
        
        print("✅ Successfully imported real dataset!\n")
        
        # Show statistics
        low_risk = db.query(Loan).filter(Loan.risk_category == "Low").count()
        medium_risk = db.query(Loan).filter(Loan.risk_category == "Medium").count()
        high_risk = db.query(Loan).filter(Loan.risk_category == "High").count()
        defaults = db.query(Loan).filter(Loan.is_default == True).count()
        
        print("📈 Database Summary:")
        print(f"   Total Loans:  {len(loans):,}")
        print(f"   Low Risk:     {low_risk}")
        print(f"   Medium Risk:  {medium_risk}")
        print(f"   High Risk:    {high_risk}")
        print(f"   Defaults:     {defaults}")
        if len(loans) > 0:
            print(f"   Default Rate: {(defaults/len(loans)*100):.1f}%\n")
        else:
            print(f"   Default Rate: 0.0%\n")
        
        print("✨ Real dataset loaded successfully!\n")
        
    except Exception as e:
        print(f"❌ Error importing dataset: {e}")
        import traceback
        traceback.print_exc()
        db.rollback()
        sys.exit(1)
    finally:
        db.close()

if __name__ == "__main__":
    import_real_dataset()
