import { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList, LineChart, Line
} from 'recharts';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '@/services/api';

// --- PRODUCTION COLOR PALETTE (DO NOT CHANGE) ---
const COLORS = {
  PAGE_BG: '#020617',
  CARD_BG: '#0F172A',
  CARD_BORDER: 'rgba(59, 130, 246, 0.35)',
  LOW_RISK: '#22C55E',
  MEDIUM_RISK: '#FACC15',
  HIGH_RISK: '#EF4444',
  ACCENT_LINE: '#06B6D4',
  TEXT_PRIMARY: '#E5E7EB',
  TEXT_SECONDARY: '#94A3B8'
};

// Risk color logic - uses camelCase key from API
const getRiskColor = (value: number) => {
  if (value < 5) return COLORS.LOW_RISK;
  if (value < 10) return COLORS.MEDIUM_RISK;
  return COLORS.HIGH_RISK;
};

const getGradeColor = (grade: string) => {
  if (['A', 'B'].includes(grade)) return COLORS.LOW_RISK;
  if (['C', 'D'].includes(grade)) return COLORS.MEDIUM_RISK;
  return COLORS.HIGH_RISK;
};

// Clean tooltip
const CleanTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#020617] border border-blue-500/30 shadow-xl rounded-lg p-3 backdrop-blur-sm">
        <p className="text-[#94A3B8] font-medium mb-1 text-xs uppercase tracking-wide">{label}</p>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: payload[0].fill || payload[0].stroke }} />
          <span className="text-[#E5E7EB] font-bold text-lg">
            {typeof payload[0].value === 'number' ? payload[0].value.toFixed(1) : payload[0].value}%
          </span>
        </div>
      </div>
    );
  }
  return null;
};

export function SegmentInsights() {
  const { data: purposeData = [] } = useQuery({
    queryKey: ['statsByPurpose'],
    queryFn: () => apiService.getDefaultRateByPurpose(),
  });

  const { data: gradeData = [] } = useQuery({
    queryKey: ['statsByGrade'],
    queryFn: () => apiService.getDefaultRateByGrade(),
  });

  const { data: incomeData = [] } = useQuery({
    queryKey: ['incomeVsRisk'],
    queryFn: () => apiService.getIncomeVsRisk(),
  });

  // Sort purpose data by defaultRate descending (API returns camelCase!)
  const sortedPurposeData = useMemo(() => {
    return [...purposeData].sort((a: any, b: any) => (b.defaultRate || 0) - (a.defaultRate || 0)).slice(0, 5);
  }, [purposeData]);

  return (
    <div className="dashboard-section animate-slide-up" style={{ animationDelay: '400ms', animationFillMode: 'forwards' }}>

      {/* Header */}
      <div className="mb-6">
        <h3 className="text-2xl font-bold text-[#E5E7EB] mb-2 flex items-center gap-3">
          <span className="h-8 w-1 bg-blue-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]"></span>
          Segment Analysis
        </h3>
      </div>

      {/* === CHART CARDS === */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* CARD 1: Default Rate by Purpose */}
        <div
          className="rounded-xl shadow-lg flex flex-col overflow-hidden hover:shadow-blue-500/10 transition-shadow"
          style={{
            backgroundColor: COLORS.CARD_BG,
            border: `1px solid ${COLORS.CARD_BORDER}`,
            height: '320px'
          }}
        >
          {/* Title */}
          <div className="px-5 pt-5 pb-3">
            <h4 className="text-base font-semibold text-[#E5E7EB]">
              Default Rate by Purpose
            </h4>
          </div>

          {/* Chart Area (70% of card) */}
          <div className="flex-1 px-5 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={sortedPurposeData}
                layout="vertical"
                margin={{ top: 0, right: 30, left: 0, bottom: 0 }}
              >
                <CartesianGrid stroke="#334155" strokeOpacity={0.2} horizontal={false} vertical={true} />
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="purpose"
                  tick={{ fill: COLORS.TEXT_SECONDARY, fontSize: 10 }}
                  width={90}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CleanTooltip />} cursor={{ fill: 'transparent' }} />
                <Bar dataKey="defaultRate" radius={[0, 4, 4, 0]} barSize={18}>
                  {sortedPurposeData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={getRiskColor(entry.defaultRate || 0)} />
                  ))}
                  <LabelList
                    dataKey="defaultRate"
                    position="right"
                    formatter={(val: number) => `${val.toFixed(1)}%`}
                    style={{ fill: COLORS.TEXT_PRIMARY, fontSize: 10, fontWeight: 'bold' }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Insight (1 line below chart) */}
          <div className="px-5 pb-4 pt-2">
            <p className="text-[13px] text-[#94A3B8] leading-[1.4]">
              ⚠️ Small business loans carry the highest default risk.
            </p>
          </div>
        </div>

        {/* CARD 2: Risk Score by Grade */}
        <div
          className="rounded-xl shadow-lg flex flex-col overflow-hidden hover:shadow-blue-500/10 transition-shadow"
          style={{
            backgroundColor: COLORS.CARD_BG,
            border: `1px solid ${COLORS.CARD_BORDER}`,
            height: '320px'
          }}
        >
          {/* Title */}
          <div className="px-5 pt-5 pb-3">
            <h4 className="text-base font-semibold text-[#E5E7EB]">
              Risk Score by Credit Grade
            </h4>
          </div>

          {/* Chart Area */}
          <div className="flex-1 px-5 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={gradeData}
                margin={{ top: 10, right: 0, left: -15, bottom: 0 }}
              >
                <CartesianGrid stroke="#334155" strokeOpacity={0.2} vertical={false} />
                <XAxis
                  dataKey="grade"
                  tick={{ fill: COLORS.TEXT_PRIMARY, fontSize: 11, fontWeight: 700 }}
                  axisLine={{ stroke: '#334155', strokeOpacity: 0.3 }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: COLORS.TEXT_SECONDARY, fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => `${val}%`}
                />
                <Tooltip content={<CleanTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                <Bar dataKey="avgProbability" radius={[4, 4, 0, 0]} barSize={28}>
                  {gradeData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={getGradeColor(entry.grade)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Insight */}
          <div className="px-5 pb-4 pt-2">
            <p className="text-[13px] text-[#94A3B8] leading-[1.4]">
              🔴 Risk increases sharply beyond Credit Grade D.
            </p>
          </div>
        </div>

        {/* CARD 3: Income Bracket vs Risk */}
        <div
          className="rounded-xl shadow-lg flex flex-col overflow-hidden hover:shadow-blue-500/10 transition-shadow"
          style={{
            backgroundColor: COLORS.CARD_BG,
            border: `1px solid ${COLORS.CARD_BORDER}`,
            height: '320px'
          }}
        >
          {/* Title */}
          <div className="px-5 pt-5 pb-3">
            <h4 className="text-base font-semibold text-[#E5E7EB]">
              Income Bracket vs Risk
            </h4>
          </div>

          {/* Chart Area */}
          <div className="flex-1 px-5 pt-2 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={incomeData}
                margin={{ top: 5, right: 10, left: -15, bottom: 5 }}
              >
                <CartesianGrid stroke="#334155" strokeOpacity={0.2} vertical={false} />
                <XAxis
                  dataKey="bracket"
                  tick={{ fill: COLORS.TEXT_SECONDARY, fontSize: 9 }}
                  axisLine={{ stroke: '#334155', strokeOpacity: 0.3 }}
                  tickLine={false}
                  angle={-30}
                  textAnchor="end"
                  height={45}
                />
                <YAxis
                  tick={{ fill: COLORS.TEXT_SECONDARY, fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => `${val}%`}
                />
                <Tooltip content={<CleanTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)' }} />
                <Line
                  type="monotone"
                  dataKey="avgRisk"
                  stroke={COLORS.ACCENT_LINE}
                  strokeWidth={3}
                  dot={{ r: 4, fill: COLORS.ACCENT_LINE, strokeWidth: 2, stroke: COLORS.CARD_BG }}
                  activeDot={{ r: 6, fill: COLORS.ACCENT_LINE }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Insight */}
          <div className="px-5 pb-4 pt-2">
            <p className="text-[13px] text-[#94A3B8] leading-[1.4]">
              📉 Higher income brackets show lower default probability.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
