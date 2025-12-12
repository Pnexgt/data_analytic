// Simulated loan dataset based on Lending Club-style data
export interface LoanRecord {
  id: string;
  borrowerName: string;
  loanAmount: number;
  annualIncome: number;
  interestRate: number;
  term: number;
  grade: string;
  purpose: string;
  state: string;
  employmentLength: number;
  dti: number;
  creditAge: number;
  defaultProbability: number;
  riskCategory: 'Low' | 'Medium' | 'High';
  expectedLoss: number;
  isDefault: boolean;
}

const purposes = ['debt_consolidation', 'credit_card', 'home_improvement', 'major_purchase', 'small_business', 'car', 'medical', 'wedding', 'vacation'];
const grades = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
const states = ['CA', 'TX', 'NY', 'FL', 'IL', 'PA', 'OH', 'GA', 'NC', 'MI', 'NJ', 'VA', 'WA', 'AZ', 'MA'];
const firstNames = ['James', 'Mary', 'Robert', 'Patricia', 'John', 'Jennifer', 'Michael', 'Linda', 'David', 'Elizabeth', 'William', 'Susan', 'Richard', 'Jessica', 'Joseph', 'Sarah', 'Thomas', 'Karen', 'Christopher', 'Lisa'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'];

function generateRandomLoan(id: number): LoanRecord {
  const grade = grades[Math.floor(Math.random() * grades.length)];
  const gradeIndex = grades.indexOf(grade);
  
  // Higher grade index = higher risk
  const baseDefaultProb = 0.02 + (gradeIndex * 0.06);
  const loanAmount = Math.floor(5000 + Math.random() * 35000);
  const annualIncome = Math.floor(30000 + Math.random() * 150000);
  const dti = Math.round((10 + Math.random() * 30) * 100) / 100;
  const employmentLength = Math.floor(Math.random() * 15);
  const creditAge = Math.floor(2 + Math.random() * 20);
  
  // Calculate default probability based on features
  const loanIncomeRatio = loanAmount / annualIncome;
  let defaultProbability = baseDefaultProb + (loanIncomeRatio * 0.3) + (dti / 100);
  defaultProbability = Math.min(Math.max(defaultProbability + (Math.random() - 0.5) * 0.15, 0.01), 0.85);
  defaultProbability = Math.round(defaultProbability * 100) / 100;
  
  const riskCategory: 'Low' | 'Medium' | 'High' = 
    defaultProbability <= 0.15 ? 'Low' :
    defaultProbability <= 0.40 ? 'Medium' : 'High';
  
  const LGD = 0.6;
  const expectedLoss = Math.round(defaultProbability * loanAmount * LGD);
  
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  
  return {
    id: `LN${String(id).padStart(6, '0')}`,
    borrowerName: `${firstName} ${lastName}`,
    loanAmount,
    annualIncome,
    interestRate: Math.round((5 + gradeIndex * 2.5 + Math.random() * 3) * 100) / 100,
    term: Math.random() > 0.4 ? 36 : 60,
    grade,
    purpose: purposes[Math.floor(Math.random() * purposes.length)],
    state: states[Math.floor(Math.random() * states.length)],
    employmentLength,
    dti,
    creditAge,
    defaultProbability,
    riskCategory,
    expectedLoss,
    isDefault: Math.random() < defaultProbability * 0.3,
  };
}

export const loanData: LoanRecord[] = Array.from({ length: 500 }, (_, i) => generateRandomLoan(i + 1));

// Aggregate statistics
export const getPortfolioStats = () => {
  const totalLoans = loanData.length;
  const totalLoanAmount = loanData.reduce((sum, loan) => sum + loan.loanAmount, 0);
  const totalExpectedLoss = loanData.reduce((sum, loan) => sum + loan.expectedLoss, 0);
  const avgInterestRate = loanData.reduce((sum, loan) => sum + loan.interestRate, 0) / totalLoans;
  const avgRiskScore = loanData.reduce((sum, loan) => sum + loan.defaultProbability, 0) / totalLoans;
  const defaultCount = loanData.filter(loan => loan.isDefault).length;
  const defaultRate = defaultCount / totalLoans;
  
  const riskDistribution = {
    low: loanData.filter(loan => loan.riskCategory === 'Low').length,
    medium: loanData.filter(loan => loan.riskCategory === 'Medium').length,
    high: loanData.filter(loan => loan.riskCategory === 'High').length,
  };
  
  return {
    totalLoans,
    totalLoanAmount,
    totalExpectedLoss,
    avgInterestRate: Math.round(avgInterestRate * 100) / 100,
    avgRiskScore: Math.round(avgRiskScore * 100) / 100,
    defaultRate: Math.round(defaultRate * 1000) / 10,
    riskDistribution,
  };
};

export const getDefaultRateByPurpose = () => {
  const purposeStats: Record<string, { total: number; defaults: number }> = {};
  
  loanData.forEach(loan => {
    if (!purposeStats[loan.purpose]) {
      purposeStats[loan.purpose] = { total: 0, defaults: 0 };
    }
    purposeStats[loan.purpose].total++;
    if (loan.isDefault) purposeStats[loan.purpose].defaults++;
  });
  
  return Object.entries(purposeStats).map(([purpose, stats]) => ({
    purpose: purpose.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
    defaultRate: Math.round((stats.defaults / stats.total) * 100 * 10) / 10,
    count: stats.total,
  })).sort((a, b) => b.defaultRate - a.defaultRate);
};

export const getDefaultRateByGrade = () => {
  const gradeStats: Record<string, { total: number; defaults: number; avgProb: number }> = {};
  
  loanData.forEach(loan => {
    if (!gradeStats[loan.grade]) {
      gradeStats[loan.grade] = { total: 0, defaults: 0, avgProb: 0 };
    }
    gradeStats[loan.grade].total++;
    gradeStats[loan.grade].avgProb += loan.defaultProbability;
    if (loan.isDefault) gradeStats[loan.grade].defaults++;
  });
  
  return grades.map(grade => ({
    grade,
    defaultRate: gradeStats[grade] ? Math.round((gradeStats[grade].defaults / gradeStats[grade].total) * 100 * 10) / 10 : 0,
    avgProbability: gradeStats[grade] ? Math.round((gradeStats[grade].avgProb / gradeStats[grade].total) * 100 * 10) / 10 : 0,
    count: gradeStats[grade]?.total || 0,
  }));
};

export const getIncomeVsRisk = () => {
  const brackets = [
    { min: 0, max: 40000, label: '<$40K' },
    { min: 40000, max: 60000, label: '$40-60K' },
    { min: 60000, max: 80000, label: '$60-80K' },
    { min: 80000, max: 100000, label: '$80-100K' },
    { min: 100000, max: 150000, label: '$100-150K' },
    { min: 150000, max: Infinity, label: '>$150K' },
  ];
  
  return brackets.map(bracket => {
    const loans = loanData.filter(loan => loan.annualIncome >= bracket.min && loan.annualIncome < bracket.max);
    const avgRisk = loans.length ? loans.reduce((sum, l) => sum + l.defaultProbability, 0) / loans.length : 0;
    return {
      bracket: bracket.label,
      avgRisk: Math.round(avgRisk * 100 * 10) / 10,
      count: loans.length,
    };
  });
};

export const getRiskDistributionData = () => {
  const buckets = Array.from({ length: 20 }, (_, i) => ({
    range: `${i * 5}-${(i + 1) * 5}%`,
    min: i * 0.05,
    max: (i + 1) * 0.05,
    count: 0,
  }));
  
  loanData.forEach(loan => {
    const bucketIndex = Math.min(Math.floor(loan.defaultProbability / 0.05), 19);
    buckets[bucketIndex].count++;
  });
  
  return buckets;
};

// Feature importance (SHAP-like) mock data
export const featureImportance = [
  { feature: 'Credit Grade', importance: 0.28, direction: 'negative' },
  { feature: 'Loan-to-Income Ratio', importance: 0.22, direction: 'negative' },
  { feature: 'DTI Ratio', importance: 0.15, direction: 'negative' },
  { feature: 'Interest Rate', importance: 0.12, direction: 'negative' },
  { feature: 'Employment Length', importance: 0.08, direction: 'positive' },
  { feature: 'Credit Age', importance: 0.06, direction: 'positive' },
  { feature: 'Annual Income', importance: 0.05, direction: 'positive' },
  { feature: 'Loan Amount', importance: 0.04, direction: 'neutral' },
];

export const getTimeSeriesData = () => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months.map((month, i) => ({
    month,
    applications: 80 + Math.floor(Math.random() * 60),
    approvals: 60 + Math.floor(Math.random() * 40),
    defaults: 3 + Math.floor(Math.random() * 8),
    defaultRate: 4 + Math.random() * 4,
  }));
};
