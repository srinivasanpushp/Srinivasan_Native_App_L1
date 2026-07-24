import React from 'react';
import { SalesRecord } from '../types';
import {
  calculateWeeklyTrends,
  calculateRegionSummaries,
  calculateCategorySummaries,
  formatCurrency,
  formatPercent
} from '../utils/calculations';
import { generateBusinessInsights } from '../utils/insights';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import {
  TrendingUp,
  Award,
  AlertCircle,
  Lightbulb,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

interface OverviewTabProps {
  filteredData: SalesRecord[];
  onNavigateToTab: (tab: 'stores' | 'inventory' | 'insights') => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({ filteredData, onNavigateToTab }) => {
  const weeklyTrends = calculateWeeklyTrends(filteredData);
  const regionSummaries = calculateRegionSummaries(filteredData);
  const categorySummaries = calculateCategorySummaries(filteredData);
  const report = generateBusinessInsights(filteredData);

  return (
    <div className="space-y-6">
      {/* 1. Executive Summary Highlight Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-2xl p-5 text-slate-100 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex items-center space-x-2">
              <span className="p-1 bg-indigo-500/20 text-indigo-400 rounded-md">
                <Lightbulb className="w-4 h-4" />
              </span>
              <h3 className="text-sm font-semibold text-indigo-300 uppercase tracking-wider">
                Executive Performance Brief
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {report.executiveSummaryText}
            </p>
          </div>
          <button
            onClick={() => onNavigateToTab('insights')}
            className="self-start md:self-center inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-xs transition whitespace-nowrap"
          >
            <span>Full Executive Report</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Main Charts Row: Weekly Trend & Regional Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Trend Chart (2 cols) */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Weekly Retail Sales Trend</h3>
              <p className="text-xs text-slate-500">
                Weekly Net Sales vs Target Sales across selected period
              </p>
            </div>
            <div className="flex items-center space-x-3 text-xs font-medium">
              <div className="flex items-center space-x-1 text-indigo-600">
                <span className="w-3 h-3 rounded-xs bg-indigo-500 inline-block" />
                <span>Net Sales</span>
              </div>
              <div className="flex items-center space-x-1 text-emerald-600">
                <span className="w-3 h-0.5 bg-emerald-500 inline-block" />
                <span>Target Sales</span>
              </div>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={weeklyTrends} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(val) => formatCurrency(val)}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  width={65}
                />
                <Tooltip
                  formatter={(value: any, name: any) => [
                    formatCurrency(value as number),
                    name === 'netSales' ? 'Net Sales' : 'Target Sales'
                  ]}
                  labelStyle={{ fontWeight: 'bold', color: '#0f172a' }}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                />
                <Area type="monotone" dataKey="netSales" stroke="#6366f1" strokeWidth={2.5} fill="url(#colorNet)" />
                <Line type="monotone" dataKey="targetSales" stroke="#10b981" strokeWidth={2} strokeDasharray="4 4" dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Regional Performance Breakdown (1 col) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Regional Performance</h3>
                <p className="text-xs text-slate-500">Net Sales & Target % by Region</p>
              </div>
              <button
                onClick={() => onNavigateToTab('stores')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Deep-Dive &rarr;
              </button>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={regionSummaries} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" tickFormatter={(val) => formatCurrency(val)} tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} />
                  <YAxis dataKey="region" type="category" tick={{ fontSize: 11, fill: '#334155', fontWeight: 600 }} axisLine={false} tickLine={false} width={60} />
                  <Tooltip
                    formatter={(val: any) => [formatCurrency(val as number), 'Net Sales']}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                  />
                  <Bar dataKey="netSales" fill="#4f46e5" radius={[0, 6, 6, 0]} barSize={18} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Regional Leaders List */}
          <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
            {regionSummaries.slice(0, 3).map((reg) => (
              <div key={reg.region} className="flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500" />
                  <span className="font-semibold text-slate-800">{reg.region} Region</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-slate-600 font-medium">{formatCurrency(reg.netSales)}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-sm font-bold text-[10px] ${
                      reg.targetAchievement >= 100
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {formatPercent(reg.targetAchievement)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Second Charts Row: Category Performance & Quick Insight Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Performance Chart (2 cols) */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Category Sales & Return Profile</h3>
              <p className="text-xs text-slate-500">Net Sales ($) vs Return Rate (%) per Product Category</p>
            </div>
            <button
              onClick={() => onNavigateToTab('inventory')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Stockout Analysis &rarr;
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categorySummaries} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" tickFormatter={(val) => formatCurrency(val)} tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} />
                <YAxis yAxisId="right" orientation="right" tickFormatter={(val) => `${val.toFixed(0)}%`} tick={{ fontSize: 10, fill: '#f59e0b' }} axisLine={false} />
                <Tooltip
                  formatter={(val: any, name: any) => [
                    name === 'netSales' ? formatCurrency(val as number) : formatPercent(val as number),
                    name === 'netSales' ? 'Net Sales' : 'Return Rate %'
                  ]}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                />
                <Legend formatter={(val) => (val === 'netSales' ? 'Net Sales ($)' : 'Return Rate (%)')} />
                <Bar yAxisId="left" dataKey="netSales" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={28} />
                <Bar yAxisId="right" dataKey="returnRate" fill="#f59e0b" radius={[6, 6, 0, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Actionable Strategic Alerts Cards (1 col) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-1">Key Action Directives</h3>
            <p className="text-xs text-slate-500 mb-3">Prioritized findings from analytics engine</p>

            <div className="space-y-2.5">
              {report.insights.slice(0, 3).map((ins) => (
                <div
                  key={ins.id}
                  className={`p-3 rounded-xl border text-xs ${
                    ins.severity === 'danger'
                      ? 'bg-rose-50/60 border-rose-200 text-rose-900'
                      : ins.severity === 'warning'
                      ? 'bg-amber-50/60 border-amber-200 text-amber-900'
                      : 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold mb-1">
                    <span className="flex items-center space-x-1.5">
                      {ins.severity === 'danger' ? (
                        <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                      ) : ins.severity === 'warning' ? (
                        <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                      ) : (
                        <Award className="w-3.5 h-3.5 text-emerald-600" />
                      )}
                      <span>{ins.title}</span>
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed opacity-90">{ins.description}</p>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => onNavigateToTab('insights')}
            className="w-full mt-2 py-2 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition text-center"
          >
            View All Action Items & Report &rarr;
          </button>
        </div>
      </div>
    </div>
  );
};
