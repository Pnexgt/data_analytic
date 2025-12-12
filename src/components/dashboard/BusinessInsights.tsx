import { TrendingUp, TrendingDown, AlertCircle, CheckCircle, Lightbulb, Target } from 'lucide-react';
import { cn } from '@/lib/utils';

const insights = [
  {
    id: 1,
    type: 'warning',
    icon: AlertCircle,
    title: 'Small Business Loans Show Highest Default Risk',
    description: 'Loans for small business purposes have a 15.2% default rate, 2.3x higher than the portfolio average. Consider stricter income verification for this segment.',
    impact: 'High',
    category: 'Segment Risk',
  },
  {
    id: 2,
    type: 'success',
    icon: CheckCircle,
    title: 'High-Income Borrowers Perform Exceptionally',
    description: 'Borrowers with income >$100K show only 4.1% default rate. Opportunity to increase loan limits for qualified high-income applicants.',
    impact: 'Medium',
    category: 'Growth',
  },
  {
    id: 3,
    type: 'insight',
    icon: Lightbulb,
    title: 'DTI Above 25% Signals Elevated Risk',
    description: 'Debt-to-income ratios above 25% correlate with 2.1x higher default probability. Current policy allows up to 35% DTI.',
    impact: 'High',
    category: 'Policy',
  },
  {
    id: 4,
    type: 'action',
    icon: Target,
    title: 'Interest Rate Adjustment Opportunity',
    description: 'Grade D-F borrowers are underpriced by ~2.3% relative to their risk. Adjusting rates could generate $1.2M additional revenue annually.',
    impact: 'High',
    category: 'Pricing',
  },
  {
    id: 5,
    type: 'success',
    icon: TrendingUp,
    title: 'Employment Length Strong Predictor',
    description: 'Borrowers with 5+ years at current employer default 35% less frequently. Consider preferential rates for long-tenure employees.',
    impact: 'Medium',
    category: 'Underwriting',
  },
];

const typeStyles = {
  warning: {
    bg: 'bg-risk-medium/5',
    border: 'border-risk-medium/20',
    iconBg: 'bg-risk-medium/10',
    iconColor: 'text-risk-medium',
  },
  success: {
    bg: 'bg-risk-low/5',
    border: 'border-risk-low/20',
    iconBg: 'bg-risk-low/10',
    iconColor: 'text-risk-low',
  },
  insight: {
    bg: 'bg-accent/5',
    border: 'border-accent/20',
    iconBg: 'bg-accent/10',
    iconColor: 'text-accent',
  },
  action: {
    bg: 'bg-primary/5',
    border: 'border-primary/20',
    iconBg: 'bg-primary/10',
    iconColor: 'text-primary',
  },
};

const impactColors = {
  High: 'bg-risk-high/10 text-risk-high border-risk-high/20',
  Medium: 'bg-risk-medium/10 text-risk-medium border-risk-medium/20',
  Low: 'bg-muted text-muted-foreground border-border',
};

export function BusinessInsights() {
  return (
    <div className="dashboard-section opacity-0 animate-slide-up" style={{ animationDelay: '700ms', animationFillMode: 'forwards' }}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold">Business Insights & Recommendations</h3>
          <p className="text-sm text-muted-foreground mt-1">Data-driven insights for lending policy optimization</p>
        </div>
      </div>

      <div className="space-y-4">
        {insights.map((insight, index) => {
          const styles = typeStyles[insight.type as keyof typeof typeStyles];
          const Icon = insight.icon;
          
          return (
            <div
              key={insight.id}
              className={cn(
                'p-4 rounded-lg border transition-all hover:shadow-md opacity-0 animate-fade-in',
                styles.bg,
                styles.border
              )}
              style={{ animationDelay: `${800 + index * 100}ms`, animationFillMode: 'forwards' }}
            >
              <div className="flex items-start gap-4">
                <div className={cn('p-2 rounded-lg shrink-0', styles.iconBg)}>
                  <Icon className={cn('w-5 h-5', styles.iconColor)} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h4 className="font-semibold text-sm">{insight.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{insight.description}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-muted-foreground">{insight.category}</span>
                      <span className={cn(
                        'px-2 py-0.5 rounded text-xs font-medium border',
                        impactColors[insight.impact as keyof typeof impactColors]
                      )}>
                        {insight.impact}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary Stats */}
      <div className="mt-6 grid grid-cols-4 gap-4">
        <div className="text-center p-3 bg-muted/30 rounded-lg">
          <div className="text-2xl font-bold text-primary">5</div>
          <div className="text-xs text-muted-foreground">Key Insights</div>
        </div>
        <div className="text-center p-3 bg-muted/30 rounded-lg">
          <div className="text-2xl font-bold text-risk-high">3</div>
          <div className="text-xs text-muted-foreground">High Impact</div>
        </div>
        <div className="text-center p-3 bg-muted/30 rounded-lg">
          <div className="text-2xl font-bold text-risk-low">$1.2M</div>
          <div className="text-xs text-muted-foreground">Revenue Opportunity</div>
        </div>
        <div className="text-center p-3 bg-muted/30 rounded-lg">
          <div className="text-2xl font-bold text-accent">-18%</div>
          <div className="text-xs text-muted-foreground">Potential Loss Reduction</div>
        </div>
      </div>
    </div>
  );
}
