import { formatCurrency } from '@/lib/utils';
import { Header } from '@/components/dashboard/Header';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '@/services/api';
import { Users, DollarSign, Activity, PieChart, Search, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { LoanDataTable } from '@/components/dashboard/LoanDataTable';
import { RiskDistribution } from '@/components/dashboard/RiskDistribution';
import { SegmentInsights } from '@/components/dashboard/SegmentInsights';
import { AddLoanModal } from '@/components/dashboard/AddLoanModal';
import { useState } from 'react';

const Portfolio = () => {
    const [isAddLoanModalOpen, setIsAddLoanModalOpen] = useState(false);

    const { data: stats, isLoading, refetch: refetchStats } = useQuery({
        queryKey: ['portfolioStats'],
        queryFn: () => apiService.getPortfolioStats(),
    });

    const handleLoanCreated = () => {
        refetchStats();
    };

    return (
        <div className="min-h-screen bg-background relative overflow-hidden">
            {/* Background Decorative Elements */}
            <div className="fixed inset-0 bg-mesh opacity-50 pointer-events-none" />
            <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px] animate-pulse-slow pointer-events-none" />
            <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/10 rounded-full blur-[120px] animate-pulse-slow pointer-events-none" style={{ animationDelay: '2s' }} />

            <Header />

            <main className="container mx-auto px-6 py-10 relative z-10">
                <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="animate-fade-in">
                        <h2 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/60">
                            Portfolio Management
                        </h2>
                        <p className="text-muted-foreground mt-2 font-medium">
                            Analyze, track and optimize your lending performance
                        </p>
                    </div>
                    <div className="flex items-center gap-3 animate-fade-in stagger-1">
                        <Button
                            className="h-11 px-6 rounded-xl glow-accent"
                            onClick={() => setIsAddLoanModalOpen(true)}
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Add Loan
                        </Button>
                        <Button
                            variant="outline"
                            className="h-11 px-6 rounded-xl"
                            onClick={async () => {
                                try {
                                    const data = await apiService.getLoans(1, 1000);
                                    const headers = ['Loan ID', 'Borrower', 'Amount', 'Income', 'Rate', 'Grade', 'Purpose', 'Risk', 'Default Prob'];
                                    const csvContent = [
                                        headers.join(','),
                                        ...data.loans.map(loan => [
                                            loan.id,
                                            `"${loan.borrowerName}"`,
                                            loan.loanAmount,
                                            loan.annualIncome,
                                            loan.interestRate,
                                            loan.grade,
                                            loan.purpose,
                                            loan.riskCategory,
                                            loan.defaultProbability
                                        ].join(','))
                                    ].join('\n');

                                    const blob = new Blob([csvContent], { type: 'text/csv' });
                                    const url = window.URL.createObjectURL(blob);
                                    const a = document.createElement('a');
                                    a.href = url;
                                    a.download = `portfolio-report-${new Date().toISOString().split('T')[0]}.csv`;
                                    a.click();
                                } catch (error) {
                                    console.error('Failed to generate report:', error);
                                }
                            }}
                        >
                            Generate Report
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                    <MetricCard
                        title="Active Loans"
                        value={stats?.totalLoans?.toLocaleString() || '1,000'}
                        subtitle="Currently managed"
                        icon={Users}
                        animationDelay={100}
                    />
                    <MetricCard
                        title="Total Value"
                        value={stats ? formatCurrency(stats.totalLoanAmount, true) : '₹13.1Cr'}
                        subtitle="Portfolio size"
                        icon={DollarSign}
                        animationDelay={200}
                    />
                    <MetricCard
                        title="Portfolio Yield"
                        value={stats ? `${stats.avgInterestRate}%` : '13.67%'}
                        subtitle="Avg. expected return"
                        icon={Activity}
                        animationDelay={300}
                    />
                    <MetricCard
                        title="Risk Profile"
                        value={stats ? `${(stats.avgRiskScore * 100).toFixed(1)}%` : '18.0%'}
                        subtitle="Average probability"
                        icon={PieChart}
                        animationDelay={400}
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                    <div className="lg:col-span-2">
                        <div className="bg-card rounded-xl border border-border/50 shadow-sm p-6">
                            <h3 className="text-xl font-bold mb-6">Loan Portfolio Details</h3>
                            <LoanDataTable />
                        </div>
                    </div>
                    <div className="space-y-8">
                        <RiskDistribution />
                        <SegmentInsights />
                    </div>
                </div>

                {/* Add Loan Modal */}
                <AddLoanModal
                    open={isAddLoanModalOpen}
                    onOpenChange={setIsAddLoanModalOpen}
                    onSuccess={handleLoanCreated}
                />
            </main>
        </div>
    );
};

export default Portfolio;

