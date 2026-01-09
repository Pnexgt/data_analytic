import { ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '@/services/api';

export function FeatureImportance() {
  const { data: featureImportance = [] } = useQuery({
    queryKey: ['featureImportance'],
    queryFn: () => apiService.getFeatureImportance(),
  });

  // Need to add this to apiService
  const maxImportance = featureImportance.length > 0
    ? Math.max(...featureImportance.map((f: any) => f.importance))
    : 1;

  return (
    <div className="dashboard-section opacity-0 animate-slide-up" style={{ animationDelay: '500ms', animationFillMode: 'forwards' }}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold">Model Explainability</h3>
          <p className="text-sm text-muted-foreground mt-1">SHAP-based feature importance analysis</p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1">
            <ArrowUp className="w-3 h-3 text-risk-low" />
            <span className="text-muted-foreground">Decreases Risk</span>
          </div>
          <div className="flex items-center gap-1">
            <ArrowDown className="w-3 h-3 text-risk-high" />
            <span className="text-muted-foreground">Increases Risk</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {featureImportance.map((feature, index) => {
          const barWidth = (feature.importance / maxImportance) * 100;
          const DirectionIcon = feature.direction === 'positive' ? ArrowUp :
            feature.direction === 'negative' ? ArrowDown : Minus;
          const directionColor = feature.direction === 'positive' ? 'text-risk-low' :
            feature.direction === 'negative' ? 'text-risk-high' : 'text-muted-foreground';
          const barColor = feature.direction === 'positive' ? 'bg-risk-low' :
            feature.direction === 'negative' ? 'bg-risk-high' : 'bg-muted-foreground';

          return (
            <div
              key={feature.feature}
              className="opacity-0 animate-fade-in"
              style={{ animationDelay: `${600 + index * 50}ms`, animationFillMode: 'forwards' }}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <DirectionIcon className={cn('w-4 h-4', directionColor)} />
                  <span className="text-sm font-medium">{feature.feature}</span>
                </div>
                <span className="text-sm font-mono text-muted-foreground">
                  {(feature.importance * 100).toFixed(0)}%
                </span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className={cn('h-full rounded-full transition-all duration-700', barColor)}
                  style={{
                    width: `${barWidth}%`,
                    transitionDelay: `${600 + index * 50}ms`
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Key Insights */}
      <div className="mt-8 p-4 bg-muted/50 rounded-lg border border-border/50">
        <h4 className="text-sm font-semibold mb-3">Key Model Insights</h4>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <span className="text-risk-high mt-1">•</span>
            <span><strong>Credit Grade</strong> is the strongest predictor of default risk, accounting for 28% of model importance.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-risk-high mt-1">•</span>
            <span><strong>Loan-to-Income Ratio</strong> above 0.4 significantly increases default probability.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-risk-low mt-1">•</span>
            <span>Borrowers with <strong>5+ years employment</strong> show 35% lower default rates.</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
