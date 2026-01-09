import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { apiService } from '@/services/api';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

interface AddLoanModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
}

const CREDIT_GRADES = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
const LOAN_PURPOSES = [
    'Wedding',
    'Car',
    'Home Improvement',
    'Small Business',
    'Vacation',
    'Credit Card',
    'Debt Consolidation',
    'Medical',
];

export function AddLoanModal({ open, onOpenChange, onSuccess }: AddLoanModalProps) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        borrowerName: '',
        loanAmount: '',
        annualIncome: '',
        interestRate: '',
        dti: '',
        grade: '',
        purpose: '',
        employmentLength: '5',
        creditAge: '10',
        term: '36',
    });

    const [errors, setErrors] = useState<Record<string, string>>({});

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.borrowerName.trim()) {
            newErrors.borrowerName = 'Borrower name is required';
        }

        if (!formData.loanAmount || parseFloat(formData.loanAmount) <= 0) {
            newErrors.loanAmount = 'Valid loan amount is required';
        }

        if (!formData.annualIncome || parseFloat(formData.annualIncome) <= 0) {
            newErrors.annualIncome = 'Valid annual income is required';
        }

        if (!formData.interestRate || parseFloat(formData.interestRate) <= 0) {
            newErrors.interestRate = 'Valid interest rate is required';
        }

        if (!formData.dti || parseFloat(formData.dti) < 0) {
            newErrors.dti = 'Valid debt-to-income ratio is required';
        }

        if (!formData.grade) {
            newErrors.grade = 'Credit grade is required';
        }

        if (!formData.purpose) {
            newErrors.purpose = 'Loan purpose is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            toast.error('Please fix the validation errors');
            return;
        }

        setLoading(true);

        try {
            const loanData = {
                borrower_name: formData.borrowerName,
                loan_amount: parseFloat(formData.loanAmount),
                annual_income: parseFloat(formData.annualIncome),
                interest_rate: parseFloat(formData.interestRate),
                term: parseInt(formData.term),
                grade: formData.grade,
                purpose: formData.purpose.toLowerCase().replace(/\s+/g, '_'),
                employment_length: parseInt(formData.employmentLength),
                dti: parseFloat(formData.dti),
                credit_age: parseInt(formData.creditAge),
            };

            await apiService.createLoan(loanData);

            toast.success('Loan created successfully!', {
                description: `Loan for ${formData.borrowerName} has been added to the portfolio.`,
            });

            // Reset form
            setFormData({
                borrowerName: '',
                loanAmount: '',
                annualIncome: '',
                interestRate: '',
                dti: '',
                grade: '',
                purpose: '',
                employmentLength: '5',
                creditAge: '10',
                term: '36',
            });

            setErrors({});
            onOpenChange(false);
            onSuccess?.();
        } catch (error: any) {
            toast.error('Failed to create loan', {
                description: error.message || 'An error occurred while creating the loan',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        // Clear error when user starts typing
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold">Add New Loan</DialogTitle>
                    <DialogDescription>
                        Enter the loan details below to add a new loan to your portfolio.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6 py-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Borrower Name */}
                        <div className="col-span-2">
                            <Label htmlFor="borrowerName">
                                Borrower Name <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="borrowerName"
                                placeholder="John Doe"
                                value={formData.borrowerName}
                                onChange={(e) => handleInputChange('borrowerName', e.target.value)}
                                className={errors.borrowerName ? 'border-destructive' : ''}
                            />
                            {errors.borrowerName && (
                                <p className="text-sm text-destructive mt-1">{errors.borrowerName}</p>
                            )}
                        </div>

                        {/* Loan Amount */}
                        <div>
                            <Label htmlFor="loanAmount">
                                Loan Amount ($) <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="loanAmount"
                                type="number"
                                step="0.01"
                                placeholder="25000"
                                value={formData.loanAmount}
                                onChange={(e) => handleInputChange('loanAmount', e.target.value)}
                                className={errors.loanAmount ? 'border-destructive' : ''}
                            />
                            {errors.loanAmount && (
                                <p className="text-sm text-destructive mt-1">{errors.loanAmount}</p>
                            )}
                        </div>

                        {/* Annual Income */}
                        <div>
                            <Label htmlFor="annualIncome">
                                Annual Income ($) <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="annualIncome"
                                type="number"
                                step="0.01"
                                placeholder="75000"
                                value={formData.annualIncome}
                                onChange={(e) => handleInputChange('annualIncome', e.target.value)}
                                className={errors.annualIncome ? 'border-destructive' : ''}
                            />
                            {errors.annualIncome && (
                                <p className="text-sm text-destructive mt-1">{errors.annualIncome}</p>
                            )}
                        </div>

                        {/* Interest Rate */}
                        <div>
                            <Label htmlFor="interestRate">
                                Interest Rate (%) <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="interestRate"
                                type="number"
                                step="0.01"
                                placeholder="7.5"
                                value={formData.interestRate}
                                onChange={(e) => handleInputChange('interestRate', e.target.value)}
                                className={errors.interestRate ? 'border-destructive' : ''}
                            />
                            {errors.interestRate && (
                                <p className="text-sm text-destructive mt-1">{errors.interestRate}</p>
                            )}
                        </div>

                        {/* Debt-to-Income Ratio */}
                        <div>
                            <Label htmlFor="dti">
                                Debt-to-Income Ratio <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="dti"
                                type="number"
                                step="0.01"
                                placeholder="25.5"
                                value={formData.dti}
                                onChange={(e) => handleInputChange('dti', e.target.value)}
                                className={errors.dti ? 'border-destructive' : ''}
                            />
                            {errors.dti && (
                                <p className="text-sm text-destructive mt-1">{errors.dti}</p>
                            )}
                        </div>

                        {/* Credit Grade */}
                        <div>
                            <Label htmlFor="grade">
                                Credit Grade <span className="text-destructive">*</span>
                            </Label>
                            <Select value={formData.grade} onValueChange={(value) => handleInputChange('grade', value)}>
                                <SelectTrigger className={errors.grade ? 'border-destructive' : ''}>
                                    <SelectValue placeholder="Select grade" />
                                </SelectTrigger>
                                <SelectContent>
                                    {CREDIT_GRADES.map((grade) => (
                                        <SelectItem key={grade} value={grade}>
                                            Grade {grade}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.grade && (
                                <p className="text-sm text-destructive mt-1">{errors.grade}</p>
                            )}
                        </div>

                        {/* Loan Purpose */}
                        <div>
                            <Label htmlFor="purpose">
                                Loan Purpose <span className="text-destructive">*</span>
                            </Label>
                            <Select value={formData.purpose} onValueChange={(value) => handleInputChange('purpose', value)}>
                                <SelectTrigger className={errors.purpose ? 'border-destructive' : ''}>
                                    <SelectValue placeholder="Select purpose" />
                                </SelectTrigger>
                                <SelectContent>
                                    {LOAN_PURPOSES.map((purpose) => (
                                        <SelectItem key={purpose} value={purpose}>
                                            {purpose}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.purpose && (
                                <p className="text-sm text-destructive mt-1">{errors.purpose}</p>
                            )}
                        </div>
                    </div>

                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={loading}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {loading ? 'Creating...' : 'Create Loan'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
