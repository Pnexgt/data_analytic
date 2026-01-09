import { useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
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
import { apiService } from '@/services/api';
import { formatCurrency, cn } from '@/lib/utils';
import { DollarSign, Users, Percent, AlertTriangle, TrendingUp, ShieldCheck } from 'lucide-react';
import { useNotifications } from '@/context/NotificationContext';

const Index = () => {
  const { addNotification } = useNotifications();

  // Fetch portfolio stats from API
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['portfolioStats'],
    queryFn: () => apiService.getPortfolioStats(),
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Trigger notifications based on stats
  useEffect(() => {
    if (!stats) return;

    // High risk alert if average risk score is above 50% (one-time per session)
    const hasShownHighRiskAlert = sessionStorage.getItem('highRiskAlertShown');
    const currentRiskScore = stats.avgRiskScore ? (stats.avgRiskScore * 100).toFixed(1) : '0';
    const lastRiskScore = sessionStorage.getItem('lastRiskScore');

    // Only show if not shown before, or if risk score changed significantly (>5%)
    const riskScoreChanged = lastRiskScore && Math.abs(parseFloat(currentRiskScore) - parseFloat(lastRiskScore)) > 5;

    if (stats.avgRiskScore && stats.avgRiskScore > 0.5 && (!hasShownHighRiskAlert || riskScoreChanged)) {
      addNotification({
        type: 'high_risk',
        title: 'High Risk Alert',
        message: `Portfolio average risk score is ${currentRiskScore}%. Consider reviewing high-risk loans.`,
      });
      sessionStorage.setItem('highRiskAlertShown', 'true');
      sessionStorage.setItem('lastRiskScore', currentRiskScore);
    }

    // Portfolio update notification on first load
    const hasShownPortfolioUpdate = sessionStorage.getItem('portfolioUpdateShown');
    if (!hasShownPortfolioUpdate) {
      addNotification({
        type: 'portfolio',
        title: 'Portfolio Update',
        message: `${stats.totalLoans} active loans with ${formatCurrency(stats.totalLoanAmount)} total value.`,
      });
      sessionStorage.setItem('portfolioUpdateShown', 'true');
    }

    // System update notification (one-time)
    const hasShownSystemUpdate = sessionStorage.getItem('systemUpdateShown');
    if (!hasShownSystemUpdate) {
      addNotification({
        type: 'system',
        title: 'System Ready',
        message: 'LendSight dashboard is connected to the backend API and ready for use.',
      });
      sessionStorage.setItem('systemUpdateShown', 'true');
    }
  }, [stats, addNotification]);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="fixed inset-0 bg-mesh opacity-50 pointer-events-none" />
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px] animate-pulse-slow pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/10 rounded-full blur-[120px] animate-pulse-slow pointer-events-none" style={{ animationDelay: '2s' }} />

      <Header />

      <main className="container mx-auto px-6 py-10 relative z-10">
        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center h-96 animate-pulse">
            <div className="w-16 h-16 rounded-3xl bg-primary/20 flex items-center justify-center mb-6">
              <TrendingUp className="w-8 h-8 text-primary animate-bounce" />
            </div>
            <h3 className="text-xl font-bold">Initializing Financial Dashboard</h3>
            <p className="text-muted-foreground mt-2 font-medium">Fetching real-time loan intelligence...</p>
          </div>
        )}

        {/* Error State */}
        {error && !stats && (
          <div className="flex items-center justify-center h-96">
            <div className="text-center bg-destructive/5 border border-destructive/20 p-10 rounded-[32px] max-w-md">
              <AlertTriangle className="h-16 w-16 text-destructive mx-auto mb-6" />
              <h3 className="text-2xl font-bold mb-3 text-destructive">Connection Interrupted</h3>
              <p className="text-muted-foreground mb-8 font-medium">
                We're unable to connect to the LendSight intelligence engine on port 8000.
                Please ensure the Python backend is active.
              </p>
              <button
                onClick={() => window.location.reload()}
                className="w-full py-4 bg-destructive text-destructive-foreground rounded-2xl font-bold hover:brightness-110 transition-all shadow-lg shadow-destructive/20"
              >
                Attempt Reconnection
              </button>
            </div>
          </div>
        )}

        {/* Main Content */}
        {stats && (
          <div className="animate-fade-in">
            {/* Page Title */}
            <div className="mb-12 relative">
              <div className="absolute left-0 top-0 w-20 h-20 bg-primary/20 blur-3xl -z-10 rounded-full" />
              <h2 className="text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground via-primary/80 to-foreground/50 animate-slide-up">
                Portfolio Overview
              </h2>
              <p className="text-muted-foreground mt-4 text-lg font-medium max-w-2xl leading-relaxed animate-slide-up" style={{ animationDelay: '0.1s' }}>
                Real-time financial intelligence dashboard monitoring loan performance, risk distribution, and predictive analytics.
              </p>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-12">
              <MetricCard
                title="Total Loans"
                value={stats.totalLoans?.toLocaleString() || '0'}
                subtitle="Active portfolio"
                icon={Users}
                animationDelay={50}
              />
              <MetricCard
                title="Portfolio Value"
                value={formatCurrency(stats.totalLoanAmount, true)}
                subtitle="Total value"
                icon={DollarSign}
                animationDelay={100}
              />
              <MetricCard
                title="Avg Interest"
                value={`${stats.avgInterestRate || 0}%`}
                subtitle="Weighted avg"
                icon={Percent}
                trend={{ value: 0.3, isPositive: true }}
                animationDelay={150}
              />
              <MetricCard
                title="Default Rate"
                value={`${stats.defaultRate || 0}%`}
                subtitle="Historical"
                icon={AlertTriangle}
                variant="warning"
                animationDelay={200}
              />
              <MetricCard
                title="Avg Risk"
                value={`${((stats.avgRiskScore || 0) * 100).toFixed(1)}%`}
                subtitle="Probability"
                icon={ShieldCheck}
                animationDelay={250}
              />
              <MetricCard
                title="Expected Loss"
                value={formatCurrency(stats.totalExpectedLoss, true)}
                subtitle="Capital at risk"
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
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
