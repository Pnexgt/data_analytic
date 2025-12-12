import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import { getRiskDistributionData, getPortfolioStats } from '@/data/loanData';

export function RiskDistribution() {
  const histogramData = useMemo(() => getRiskDistributionData(), []);
  const stats = useMemo(() => getPortfolioStats(), []);

  const pieData = [
    { name: 'Low Risk', value: stats.riskDistribution.low, color: 'hsl(142, 76%, 36%)' },
    { name: 'Medium Risk', value: stats.riskDistribution.medium, color: 'hsl(38, 92%, 50%)' },
    { name: 'High Risk', value: stats.riskDistribution.high, color: 'hsl(0, 72%, 51%)' },
  ];

  const getBarColor = (index: number) => {
    if (index < 3) return 'hsl(142, 76%, 36%)';
    if (index < 8) return 'hsl(38, 92%, 50%)';
    return 'hsl(0, 72%, 51%)';
  };

  return (
    <div className="dashboard-section opacity-0 animate-slide-up" style={{ animationDelay: '300ms', animationFillMode: 'forwards' }}>
      <h3 className="text-lg font-semibold mb-6">Risk Distribution Analysis</h3>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Histogram */}
        <div>
          <h4 className="text-sm font-medium text-muted-foreground mb-4">Default Probability Distribution</h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={histogramData} margin={{ top: 5, right: 10, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis 
                  dataKey="range" 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                  tickLine={false}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  interval={3}
                  angle={-45}
                  textAnchor="end"
                />
                <YAxis 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    boxShadow: 'var(--shadow-lg)',
                  }}
                  labelStyle={{ color: 'hsl(var(--foreground))' }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {histogramData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={getBarColor(index)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div>
          <h4 className="text-sm font-medium text-muted-foreground mb-4">Risk Category Breakdown</h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  formatter={(value: number) => [`${value} loans`, '']}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value) => <span className="text-sm text-foreground">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Risk Summary Cards */}
      <div className="grid grid-cols-3 gap-4 mt-6">
        <div className="p-4 rounded-lg bg-risk-low/10 border border-risk-low/20">
          <div className="text-2xl font-bold text-risk-low">{stats.riskDistribution.low}</div>
          <div className="text-sm text-muted-foreground">Low Risk (≤15%)</div>
          <div className="text-xs text-risk-low mt-1">
            {Math.round((stats.riskDistribution.low / stats.totalLoans) * 100)}% of portfolio
          </div>
        </div>
        <div className="p-4 rounded-lg bg-risk-medium/10 border border-risk-medium/20">
          <div className="text-2xl font-bold text-risk-medium">{stats.riskDistribution.medium}</div>
          <div className="text-sm text-muted-foreground">Medium Risk (15-40%)</div>
          <div className="text-xs text-risk-medium mt-1">
            {Math.round((stats.riskDistribution.medium / stats.totalLoans) * 100)}% of portfolio
          </div>
        </div>
        <div className="p-4 rounded-lg bg-risk-high/10 border border-risk-high/20">
          <div className="text-2xl font-bold text-risk-high">{stats.riskDistribution.high}</div>
          <div className="text-sm text-muted-foreground">High Risk ({'>'}40%)</div>
          <div className="text-xs text-risk-high mt-1">
            {Math.round((stats.riskDistribution.high / stats.totalLoans) * 100)}% of portfolio
          </div>
        </div>
      </div>
    </div>
  );
}
