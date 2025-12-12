import { useMemo } from 'react';
import { Header } from '@/components/dashboard/Header';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { RiskDistribution } from '@/components/dashboard/RiskDistribution';
import { SegmentInsights } from '@/components/dashboard/SegmentInsights';
import { FeatureImportance } from '@/components/dashboard/FeatureImportance';
import { PolicySimulation } from '@/components/dashboard/PolicySimulation';
import { BusinessInsights } from '@/components/dashboard/BusinessInsights';
import { LoanDataTable } from '@/components/dashboard/LoanDataTable';
import { TimeSeriesChart } from '@/components/dashboard/TimeSeriesChart';
import { SectionDivider, FancyDivider } from '@/components/ui/section-divider';
import { getPortfolioStats } from '@/data/loanData';
import { DollarSign, Users, Percent, AlertTriangle, TrendingUp, ShieldCheck } from 'lucide-react';

const Index = () => {
  const stats = useMemo(() => getPortfolioStats(), []);

  const formatCurrency = (value: number) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
    return `$${value.toFixed(0)}`;
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-6 py-8">
        {/* Page Title */}
        <div className="mb-8 opacity-0 animate-fade-in" style={{ animationFillMode: 'forwards' }}>
          <h2 className="text-2xl font-bold tracking-tight">Portfolio Overview</h2>
          <p className="text-muted-foreground mt-1">
            Real-time loan default prediction and risk analytics dashboard
          </p>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
          <MetricCard
            title="Total Loans"
            value={stats.totalLoans.toLocaleString()}
            subtitle="Active portfolio"
            icon={Users}
            animationDelay={50}
          />
          <MetricCard
            title="Portfolio Value"
            value={formatCurrency(stats.totalLoanAmount)}
            subtitle="Total loan amount"
            icon={DollarSign}
            animationDelay={100}
          />
          <MetricCard
            title="Avg Interest Rate"
            value={`${stats.avgInterestRate}%`}
            subtitle="Weighted average"
            icon={Percent}
            trend={{ value: 0.3, isPositive: true }}
            animationDelay={150}
          />
          <MetricCard
            title="Default Rate"
            value={`${stats.defaultRate}%`}
            subtitle="Historical rate"
            icon={AlertTriangle}
            variant="warning"
            animationDelay={200}
          />
          <MetricCard
            title="Avg Risk Score"
            value={`${(stats.avgRiskScore * 100).toFixed(1)}%`}
            subtitle="Portfolio average"
            icon={ShieldCheck}
            animationDelay={250}
          />
          <MetricCard
            title="Expected Loss"
            value={formatCurrency(stats.totalExpectedLoss)}
            subtitle="At risk amount"
            icon={TrendingUp}
            variant="danger"
            animationDelay={300}
          />
        </div>

        <SectionDivider variant="gradient" />

        {/* Time Series Chart */}
        <div className="mb-8">
          <TimeSeriesChart />
        </div>

        <SectionDivider variant="glow" />

        {/* Risk Distribution */}
        <div className="mb-8">
          <RiskDistribution />
        </div>

        <FancyDivider />

        {/* Segment Insights */}
        <div className="mb-8">
          <SegmentInsights />
        </div>

        <SectionDivider label="Model Analytics" />

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <FeatureImportance />
          <PolicySimulation />
        </div>

        <SectionDivider variant="dotted" />

        {/* Business Insights */}
        <div className="mb-8">
          <BusinessInsights />
        </div>

        <SectionDivider label="Loan Records" />

        {/* Loan Data Table */}
        <div className="mb-8">
          <LoanDataTable />
        </div>

        {/* Footer */}
        <footer className="mt-12 relative">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
          <div className="absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-primary/5 to-transparent" />
          <div className="pt-8 text-center text-sm text-muted-foreground">
            <p className="font-medium">LendSight — Loan Default Prediction & Finance Analytics Platform</p>
            <p className="mt-1 text-xs">Built with XGBoost, SHAP, and Modern Data Science Techniques</p>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default Index;
