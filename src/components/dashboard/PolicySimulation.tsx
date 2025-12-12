import { useState, useMemo } from 'react';
import { Slider } from '@/components/ui/slider';
import { loanData, getPortfolioStats } from '@/data/loanData';
import { TrendingUp, TrendingDown, DollarSign, Users, ShieldCheck, AlertTriangle } from 'lucide-react';

export function PolicySimulation() {
  const [approvalThreshold, setApprovalThreshold] = useState([0.40]);
  const [lowRiskMax, setLowRiskMax] = useState([0.15]);
  
  const stats = useMemo(() => getPortfolioStats(), []);
  
  const simulationResults = useMemo(() => {
    const threshold = approvalThreshold[0];
    const approvedLoans = loanData.filter(loan => loan.defaultProbability <= threshold);
    const rejectedLoans = loanData.filter(loan => loan.defaultProbability > threshold);
    
    const approvalRate = (approvedLoans.length / loanData.length) * 100;
    const approvedVolume = approvedLoans.reduce((sum, loan) => sum + loan.loanAmount, 0);
    const expectedLoss = approvedLoans.reduce((sum, loan) => sum + loan.expectedLoss, 0);
    const avgRisk = approvedLoans.length 
      ? approvedLoans.reduce((sum, loan) => sum + loan.defaultProbability, 0) / approvedLoans.length * 100
      : 0;
    
    // Estimate revenue (simplified: interest over loan term)
    const estimatedRevenue = approvedLoans.reduce((sum, loan) => {
      const avgInterest = loan.interestRate / 100;
      return sum + (loan.loanAmount * avgInterest * (loan.term / 12));
    }, 0);
    
    const netRevenue = estimatedRevenue - expectedLoss;
    
    // Compare to baseline (40% threshold)
    const baselineApproved = loanData.filter(loan => loan.defaultProbability <= 0.40);
    const baselineExpectedLoss = baselineApproved.reduce((sum, loan) => sum + loan.expectedLoss, 0);
    
    return {
      approvalRate: Math.round(approvalRate * 10) / 10,
      approvedLoans: approvedLoans.length,
      rejectedLoans: rejectedLoans.length,
      approvedVolume,
      expectedLoss,
      avgRisk: Math.round(avgRisk * 10) / 10,
      estimatedRevenue,
      netRevenue,
      lossReduction: Math.round((1 - expectedLoss / baselineExpectedLoss) * 100),
    };
  }, [approvalThreshold]);

  const formatCurrency = (value: number) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
    return `$${value.toFixed(0)}`;
  };

  return (
    <div className="dashboard-section opacity-0 animate-slide-up" style={{ animationDelay: '600ms', animationFillMode: 'forwards' }}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold">Policy Simulation</h3>
          <p className="text-sm text-muted-foreground mt-1">Adjust approval thresholds to see portfolio impact</p>
        </div>
      </div>

      {/* Threshold Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">Approval Threshold</label>
            <span className="text-sm font-mono bg-primary/10 px-2 py-1 rounded text-primary">
              ≤ {Math.round(approvalThreshold[0] * 100)}%
            </span>
          </div>
          <Slider
            value={approvalThreshold}
            onValueChange={setApprovalThreshold}
            min={0.10}
            max={0.70}
            step={0.05}
            className="w-full"
          />
          <p className="text-xs text-muted-foreground">
            Loans with default probability above this threshold will be rejected
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">Low Risk Classification</label>
            <span className="text-sm font-mono bg-risk-low/10 px-2 py-1 rounded text-risk-low">
              ≤ {Math.round(lowRiskMax[0] * 100)}%
            </span>
          </div>
          <Slider
            value={lowRiskMax}
            onValueChange={setLowRiskMax}
            min={0.05}
            max={0.30}
            step={0.05}
            className="w-full"
          />
          <p className="text-xs text-muted-foreground">
            Borrowers below this threshold are classified as low risk
          </p>
        </div>
      </div>

      {/* Simulation Results */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-lg bg-muted/50 border border-border/50">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground">Approval Rate</span>
          </div>
          <div className="text-2xl font-bold">{simulationResults.approvalRate}%</div>
          <div className="text-xs text-muted-foreground mt-1">
            {simulationResults.approvedLoans} approved / {simulationResults.rejectedLoans} rejected
          </div>
        </div>

        <div className="p-4 rounded-lg bg-muted/50 border border-border/50">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground">Portfolio Volume</span>
          </div>
          <div className="text-2xl font-bold">{formatCurrency(simulationResults.approvedVolume)}</div>
          <div className="text-xs text-muted-foreground mt-1">
            Total approved loan value
          </div>
        </div>

        <div className="p-4 rounded-lg bg-risk-high/5 border border-risk-high/20">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-risk-high" />
            <span className="text-xs font-medium text-muted-foreground">Expected Loss</span>
          </div>
          <div className="text-2xl font-bold text-risk-high">{formatCurrency(simulationResults.expectedLoss)}</div>
          <div className="text-xs text-risk-low mt-1 flex items-center gap-1">
            {simulationResults.lossReduction > 0 && (
              <>
                <TrendingDown className="w-3 h-3" />
                {simulationResults.lossReduction}% vs baseline
              </>
            )}
          </div>
        </div>

        <div className="p-4 rounded-lg bg-risk-low/5 border border-risk-low/20">
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck className="w-4 h-4 text-risk-low" />
            <span className="text-xs font-medium text-muted-foreground">Avg Risk Score</span>
          </div>
          <div className="text-2xl font-bold text-risk-low">{simulationResults.avgRisk}%</div>
          <div className="text-xs text-muted-foreground mt-1">
            Portfolio default probability
          </div>
        </div>
      </div>

      {/* Revenue Impact */}
      <div className="mt-6 p-4 bg-primary/5 rounded-lg border border-primary/20">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-semibold">Projected Net Revenue</h4>
            <p className="text-xs text-muted-foreground mt-1">Estimated interest income minus expected losses</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-primary">{formatCurrency(simulationResults.netRevenue)}</div>
            <div className="text-xs text-muted-foreground">
              Revenue: {formatCurrency(simulationResults.estimatedRevenue)} - Loss: {formatCurrency(simulationResults.expectedLoss)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
