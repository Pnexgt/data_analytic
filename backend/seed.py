# Database seed script
import sys
import random
from sqlalchemy.orm import Session
from app.database import SessionLocal, engine
from app.models import Base, Loan

# Data for loan generation
purposes = ['debt_consolidation', 'credit_card', 'home_improvement', 'major_purchase', 
            'small_business', 'car', 'medical', 'wedding', 'vacation']
grades = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
states = ['CA', 'TX', 'NY', 'FL', 'IL', 'PA', 'OH', 'GA', 'NC', 'MI', 'NJ', 'VA', 'WA', 'AZ', 'MA']
first_names = ['James', 'Mary', 'Robert', 'Patricia', 'John', 'Jennifer', 'Michael', 'Linda', 
               'David', 'Elizabeth', 'William', 'Susan', 'Richard', 'Jessica', 'Joseph', 'Sarah']
last_names = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 
              'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Wilson', 'Anderson', 'Thomas']

def generate_loan(id_num: int):
    """Generate a single random loan record."""
    grade = random.choice(grades)
    grade_index = grades.index(grade)
    
    base_default_prob = 0.02 + (grade_index * 0.06)
    loan_amount = round(5000 + random.random() * 35000, 2)
    annual_income = round(30000 + random.random() * 150000, 2)
    dti = round((10 + random.random() * 30), 2)
    employment_length = random.randint(0, 15)
    credit_age = random.randint(2, 20)
    
    loan_income_ratio = loan_amount / annual_income
    default_probability = base_default_prob + (loan_income_ratio * 0.3) + (dti / 100)
    default_probability = min(max(default_probability + (random.random() - 0.5) * 0.15, 0.01), 0.85)
    default_probability = round(default_probability, 2)
    
    risk_category = "Low" if default_probability <= 0.15 else "Medium" if default_probability <= 0.40 else "High"
    
    lgd = 0.6
    expected_loss = round(default_probability * loan_amount * lgd, 2)
    
    return Loan(
        id=f"LN{str(id_num).zfill(6)}",
        borrower_name=f"{random.choice(first_names)} {random.choice(last_names)}",
        loan_amount=loan_amount,
        annual_income=annual_income,
        interest_rate=round(5 + grade_index * 2.5 + random.random() * 3, 2),
        term=36 if random.random() > 0.4 else 60,
        grade=grade,
        purpose=random.choice(purposes),
        state=random.choice(states),
        employment_length=employment_length,
        dti=dti,
        credit_age=credit_age,
        default_probability=default_probability,
        risk_category=risk_category,
        expected_loss=expected_loss,
        is_default=random.random() < default_probability * 0.3
    )

def seed_database():
    """Seed the database with loan data."""
    print("🌱 Starting database seed...\n")
    
    # Create tables
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        # Check if data already exists
        existing_count = db.query(Loan).count()
        if existing_count > 0:
            print(f"⚠️  Database already contains {existing_count} loans.")
            print("   Skipping seed to prevent duplicates.\n")
            return
        
        # Generate and insert loans
        print("📊 Generating 500 loan records...")
        loans = [generate_loan(i + 1) for i in range(500)]
        
        db.bulk_save_objects(loans)
        db.commit()
        
        print("✅ Successfully inserted 500 loan records!\n")
        
        # Show statistics
        low_risk = db.query(Loan).filter(Loan.risk_category == "Low").count()
        medium_risk = db.query(Loan).filter(Loan.risk_category == "Medium").count()
        high_risk = db.query(Loan).filter(Loan.risk_category == "High").count()
        
        print("📈 Database Summary:")
        print(f"   Total Loans:  500")
        print(f"   Low Risk:     {low_risk}")
        print(f"   Medium Risk:  {medium_risk}")
        print(f"   High Risk:    {high_risk}\n")
        
        print("✨ Database seed completed successfully!\n")
        
    except Exception as e:
        print(f"❌ Error seeding database: {e}")
        db.rollback()
        sys.exit(1)
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
