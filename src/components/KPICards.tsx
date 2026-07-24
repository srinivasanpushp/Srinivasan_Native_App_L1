import React from 'react';
import { KPIMetrics } from '../types';
import { formatCurrency, formatPercent } from '../utils/calculations';
import {
  DollarSign,
  Target,
  ShoppingBag,
  RotateCcw,
  Percent,
  TrendingUp,
  TrendingDown,
  AlertTriangle
} from 'lucide-react';

interface KPICardsProps {
  kpi: KPIMetrics;
}

export const KPICards: React.FC<KPICardsProps> = ({ kpi }) => {
  const isTargetAchieved = kpi.targetAchievementRate >= 100;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
      {/* 1. Net Sales Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:shadow-md transition">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Net Sales
          </span>
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
        <div className="text-2xl font-bold text-slate-900 mb-1">
          {formatCurrency(kpi.totalNetSales)}
        </div>
        <div className="flex items-center text-xs text-slate-500">
          <span className="font-medium text-slate-600 mr-1">Target:</span>
          <span>{formatCurrency(kpi.totalTargetSales)}</span>
        </div>
      </div>

      {/* 2. Target Achievement Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:shadow-md transition">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Target Achievement
          </span>
          <div
            className={`p-2 rounded-lg ${
              isTargetAchieved ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
            }`}
          >
            <Target className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline space-x-2 mb-1">
          <span
            className={`text-2xl font-bold ${
              isTargetAchieved ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {formatPercent(kpi.targetAchievementRate)}
          </span>
          <span className="text-xs font-semibold">
            {isTargetAchieved ? (
              <span className="text-emerald-600 inline-flex items-center">
                <TrendingUp className="w-3.5 h-3.5 mr-0.5" /> Met
              </span>
            ) : (
              <span className="text-rose-600 inline-flex items-center">
                <TrendingDown className="w-3.5 h-3.5 mr-0.5" /> Lagging
              </span>
            )}
          </span>
        </div>
        <div className="text-xs text-slate-500">
          Gap:{' '}
          <span className={kpi.salesVsTargetGap >= 0 ? 'text-emerald-600 font-semibold' : 'text-rose-600 font-semibold'}>
            {kpi.salesVsTargetGap >= 0 ? '+' : ''}
            {formatCurrency(kpi.salesVsTargetGap)}
          </span>
        </div>
      </div>

      {/* 3. Average Transaction Value (ATV) Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:shadow-md transition">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Avg Transaction Value
          </span>
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            <ShoppingBag className="w-5 h-5" />
          </div>
        </div>
        <div className="text-2xl font-bold text-slate-900 mb-1">
          {formatCurrency(kpi.averageTransactionValue)}
        </div>
        <div className="text-xs text-slate-500 truncate">
          Across {kpi.totalTransactions.toLocaleString()} transactions
        </div>
      </div>

      {/* 4. Return Rate Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:shadow-md transition">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Return Rate
          </span>
          <div
            className={`p-2 rounded-lg ${
              kpi.returnRate > 7.5 ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-600'
            }`}
          >
            <RotateCcw className="w-5 h-5" />
          </div>
        </div>
        <div className="text-2xl font-bold text-slate-900 mb-1">
          {formatPercent(kpi.returnRate)}
        </div>
        <div className="text-xs text-slate-500">
          Total Returns: <span className="font-semibold text-slate-700">{formatCurrency(kpi.totalReturnAmount)}</span>
        </div>
      </div>

      {/* 5. Discount Rate Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:shadow-md transition">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Discount Rate
          </span>
          <div className="p-2 bg-teal-50 text-teal-600 rounded-lg">
            <Percent className="w-5 h-5" />
          </div>
        </div>
        <div className="text-2xl font-bold text-slate-900 mb-1">
          {formatPercent(kpi.discountRate)}
        </div>
        <div className="text-xs text-slate-500">
          Discount total: <span className="font-semibold text-slate-700">{formatCurrency(kpi.totalDiscountAmount)}</span>
        </div>
      </div>
    </div>
  );
};
