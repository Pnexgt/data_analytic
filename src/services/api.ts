// API Service for LendSight Backend
const API_BASE_URL = `http://${window.location.hostname}:8000`;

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

export interface PortfolioStats {
    totalLoans: number;
    totalLoanAmount: number;
    totalExpectedLoss: number;
    avgInterestRate: number;
    avgRiskScore: number;
    defaultRate: number;
    riskDistribution: {
        low: number;
        medium: number;
        high: number;
    };
}

export interface PaginatedLoans {
    loans: LoanRecord[];
    total: number;
    page: number;
    pages: number;
}

class ApiService {
    private baseUrl: string;

    constructor(baseUrl: string = API_BASE_URL) {
        this.baseUrl = baseUrl;
        console.log('ApiService initialized with baseUrl:', this.baseUrl);
    }

    async getPortfolioStats(): Promise<PortfolioStats> {
        try {
            const url = `${this.baseUrl}/api/stats/portfolio`;
            console.log('Fetching portfolio stats from:', url);
            const response = await fetch(url);
            if (!response.ok) {
                console.error('API Error Response:', response.status, response.statusText);
                throw new Error(`Failed to fetch portfolio stats: ${response.status}`);
            }
            return response.json();
        } catch (error) {
            console.error('Fetch operation failed:', error);
            throw error;
        }
    }

    async getLoans(page: number = 1, limit: number = 100, filters?: {
        grade?: string;
        riskCategory?: string;
        purpose?: string;
        search?: string;
    }): Promise<PaginatedLoans> {
        const queryParams: Record<string, string> = {
            page: page.toString(),
            limit: limit.toString(),
        };

        if (filters) {
            Object.entries(filters).forEach(([key, value]) => {
                if (value !== undefined && value !== null && value !== '') {
                    queryParams[key] = value as string;
                }
            });
        }

        const params = new URLSearchParams(queryParams);
        const response = await fetch(`${this.baseUrl}/api/loans?${params}`);
        if (!response.ok) throw new Error('Failed to fetch loans');
        return response.json();
    }

    async getLoanById(id: string): Promise<LoanRecord> {
        const response = await fetch(`${this.baseUrl}/api/loans/${id}`);
        if (!response.ok) throw new Error('Failed to fetch loan');
        return response.json();
    }

    async createLoan(loanData: {
        borrower_name: string;
        loan_amount: number;
        annual_income: number;
        interest_rate: number;
        term: number;
        grade: string;
        purpose: string;
        employment_length: number;
        dti: number;
        credit_age: number;
    }): Promise<LoanRecord> {
        const response = await fetch(`${this.baseUrl}/api/loans`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(loanData),
        });
        if (!response.ok) {
            const error = await response.json().catch(() => ({ detail: 'Failed to create loan' }));
            throw new Error(error.detail || 'Failed to create loan');
        }
        return response.json();
    }

    async getDefaultRateByPurpose(): Promise<any> {
        const response = await fetch(`${this.baseUrl}/api/stats/by-purpose`);
        if (!response.ok) throw new Error('Failed to fetch default rate by purpose');
        return response.json();
    }

    async getDefaultRateByGrade(): Promise<any> {
        const response = await fetch(`${this.baseUrl}/api/stats/by-grade`);
        if (!response.ok) throw new Error('Failed to fetch default rate by grade');
        return response.json();
    }

    async getIncomeVsRisk(): Promise<any> {
        const response = await fetch(`${this.baseUrl}/api/stats/income-vs-risk`);
        if (!response.ok) throw new Error('Failed to fetch income vs risk');
        return response.json();
    }

    async getRiskDistribution(): Promise<any> {
        const response = await fetch(`${this.baseUrl}/api/stats/risk-distribution`);
        if (!response.ok) throw new Error('Failed to fetch risk distribution');
        return response.json();
    }

    async getTimeSeries(): Promise<any> {
        const response = await fetch(`${this.baseUrl}/api/stats/time-series`);
        if (!response.ok) throw new Error('Failed to fetch time series');
        return response.json();
    }

    async getFeatureImportance(): Promise<any> {
        const response = await fetch(`${this.baseUrl}/api/stats/feature-importance`);
        if (!response.ok) throw new Error('Failed to fetch feature importance');
        return response.json();
    }

    async predictLoanDefault(loanData: {
        loanAmount: number;
        annualIncome: number;
        interestRate: number;
        term: number;
        grade: string;
        purpose: string;
        employmentLength: number;
        dti: number;
        creditAge: number;
    }): Promise<any> {
        const response = await fetch(`${this.baseUrl}/api/predictions/predict`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(loanData),
        });
        if (!response.ok) throw new Error('Failed to predict loan default');
        return response.json();
    }

    async trainModel(): Promise<any> {
        const response = await fetch(`${this.baseUrl}/api/ml/train`, {
            method: 'POST',
        });
        if (!response.ok) throw new Error('Failed to start model training');
        return response.json();
    }

    async getTrainingProgress(jobId: string): Promise<any> {
        const response = await fetch(`${this.baseUrl}/api/ml/train/${jobId}`);
        if (!response.ok) throw new Error('Failed to fetch training progress');
        return response.json();
    }

    async getModelStatus(): Promise<any> {
        const response = await fetch(`${this.baseUrl}/api/ml/status`);
        if (!response.ok) throw new Error('Failed to fetch model status');
        return response.json();
    }
}

export const apiService = new ApiService();
