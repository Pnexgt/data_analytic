import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '@/services/api';

// Enhanced tooltip with glassmorphic design
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="backdrop-blur-xl bg-background/95 border-2 border-border/50 rounded-2xl p-4 shadow-2xl animate-in fade-in zoom-in duration-200">
        <p className="text-foreground font-bold mb-2 text-sm tracking-wide">{label}</p>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: payload[0].fill }} />
          <p className="text-foreground text-sm">
            Count: <span className="font-extrabold text-lg ml-1">{payload[0].value}</span>
          </p>
        </div>
      </div>
    );
  }
  return null;
};

// Enhanced pie tooltip
const CustomPieTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="backdrop-blur-xl bg-background/95 border-2 border-border/50 rounded-2xl p-4 shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-4 h-4 rounded-full ring-2 ring-white/30" style={{ backgroundColor: payload[0].payload.color }} />
          <p className="text-foreground font-bold text-sm">{payload[0].name}</p>
        </div>
        <p className="text-foreground text-lg font-extrabold ml-7">
          {payload[0].value} <span className="text-xs font-normal text-muted-foreground">loans</span>
        </p>
      </div>
    );
  }
  return null;
};

export function RiskDistribution() {
  const { data: stats } = useQuery({
    queryKey: ['portfolioStats'],
    queryFn: () => apiService.getPortfolioStats(),
  });

  const { data: distributionData } = useQuery({
    queryKey: ['riskDistribution'],
    queryFn: () => apiService.getRiskDistribution(),
  });

  const pieData = useMemo(() => {
    if (!stats) return [];
    return [
      { name: 'Low Risk', value: stats.riskDistribution.low, color: '#4ade80' },
      { name: 'Medium Risk', value: stats.riskDistribution.medium, color: '#fbbf24' },
      { name: 'High Risk', value: stats.riskDistribution.high, color: '#f87171' },
    ];
  }, [stats]);

  const histogramData = distributionData || [];

  // BRIGHT SOLID COLORS - No gradients
  const getBarColor = (index: number) => {
    if (index < 3) return '#4ade80'; // Bright Green
    if (index < 8) return '#fbbf24'; // Bright Yellow
    return '#f87171'; // Bright Red
  };

  return (
    <>
      <style>{`
        @keyframes slideUp {
          from {
            transform: translateY(20px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        
        @keyframes rotate {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes pulse-glow {
          0%, 100% {
            filter: drop-shadow(0 0 8px currentColor);
          }
          50% {
            filter: drop-shadow(0 0 16px currentColor);
          }
        }
        
        .recharts-pie-sector {
          filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3));
          transition: all 0.3s ease;
        }
        
        .recharts-pie-sector:hover {
          filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.4));
          transform: scale(1.05);
        }

        .stat-card-glow {
          position: relative;
          overflow: hidden;
        }

        .stat-card-glow::before {
          content: '';
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle, currentColor 0%, transparent 70%);
          opacity: 0.03;
          animation: pulse-glow 3s ease-in-out infinite;
        }
      `}</style>

      <div className="dashboard-section opacity-0 animate-slide-up" style={{ animationDelay: '300ms', animationFillMode: 'forwards' }}>
        <h3 className="text-lg font-semibold mb-6 flex items-center gap-3">
          <span className="h-1 w-12 bg-gradient-to-r from-primary to-transparent rounded-full"></span>
          Risk Distribution Analysis
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Gradient Histogram */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent rounded-xl -z-10 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <h4 className="text-sm font-medium text-muted-foreground mb-4 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              Default Probability Distribution
            </h4>
            <div className="h-72 bg-gradient-to-br from-background/50 to-background/30 rounded-xl p-4 backdrop-blur-sm border border-border/30">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={histogramData} margin={{ top: 5, right: 10, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="5 5" stroke="hsl(var(--border))" strokeOpacity={0.3} vertical={false} />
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
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted))', opacity: 0.1 }} />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                    {histogramData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={getBarColor(index)} stroke="rgba(255,255,255,0.2)" strokeWidth={1} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Animated Donut Chart */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-l from-primary/5 to-transparent rounded-xl -z-10 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <h4 className="text-sm font-medium text-muted-foreground mb-4 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" style={{ animationDelay: '0.5s' }} />
              Risk Category Breakdown
            </h4>
            <div className="h-72 bg-gradient-to-bl from-background/50 to-background/30 rounded-xl p-4 backdrop-blur-sm border border-border/30">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <defs>
                    <filter id="pieGlow">
                      <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                      <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="45%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                    filter="url(#pieGlow)"
                    animationBegin={0}
                    animationDuration={800}
                    animationEasing="ease-out"
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color}
                        strokeWidth={2}
                        stroke="hsl(var(--background))"
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomPieTooltip />} />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    iconType="circle"
                    formatter={(value) => (
                      <span className="text-sm text-foreground font-medium">{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Enhanced Risk Summary Cards */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="stat-card-glow relative overflow-hidden rounded-2xl border border-white/10 bg-card/40 backdrop-blur-md p-5 bg-gradient-to-br from-risk-low/10 to-risk-low/5 border-risk-low/20 hover:border-risk-low/60 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-risk-low/10">
            <div className="text-3xl font-black text-risk-low mb-1 animate-in fade-in slide-in-from-bottom-2 duration-500" style={{ animationDelay: '100ms' }}>
              {stats?.riskDistribution.low || 0}
            </div>
            <div className="text-xs font-bold uppercase tracking-widest text-risk-low">Low Risk</div>
            <div className="text-xs font-semibold mt-2 text-risk-low flex items-center gap-1">
              <div className="h-1.5 w-1.5 rounded-full bg-risk-low animate-pulse" />
              {stats ? Math.round((stats.riskDistribution.low / stats.totalLoans) * 100) : 0}% of portfolio
            </div>
          </div>

          <div className="stat-card-glow relative overflow-hidden rounded-2xl border border-white/10 bg-card/40 backdrop-blur-md p-5 bg-gradient-to-br from-risk-medium/10 to-risk-medium/5 border-risk-medium/20 hover:border-risk-medium/60 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-risk-medium/10">
            <div className="text-3xl font-black text-risk-medium mb-1 animate-in fade-in slide-in-from-bottom-2 duration-500" style={{ animationDelay: '200ms' }}>
              {stats?.riskDistribution.medium || 0}
            </div>
            <div className="text-xs font-bold uppercase tracking-widest text-risk-medium">Medium Risk</div>
            <div className="text-xs font-semibold mt-2 text-risk-medium flex items-center gap-1">
              <div className="h-1.5 w-1.5 rounded-full bg-risk-medium animate-pulse" style={{ animationDelay: '0.5s' }} />
              {stats ? Math.round((stats.riskDistribution.medium / stats.totalLoans) * 100) : 0}% of portfolio
            </div>
          </div>

          <div className="stat-card-glow relative overflow-hidden rounded-2xl border border-white/10 bg-card/40 backdrop-blur-md p-5 bg-gradient-to-br from-risk-high/10 to-risk-high/5 border-risk-high/20 hover:border-risk-high/60 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-risk-high/10">
            <div className="text-3xl font-black text-risk-high mb-1 animate-in fade-in slide-in-from-bottom-2 duration-500" style={{ animationDelay: '300ms' }}>
              {stats?.riskDistribution.high || 0}
            </div>
            <div className="text-xs font-bold uppercase tracking-widest text-risk-high">High Risk</div>
            <div className="text-xs font-semibold mt-2 text-risk-high flex items-center gap-1">
              <div className="h-1.5 w-1.5 rounded-full bg-risk-high animate-pulse" style={{ animationDelay: '1s' }} />
              {stats ? Math.round((stats.riskDistribution.high / stats.totalLoans) * 100) : 0}% of portfolio
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
