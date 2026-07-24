import React from 'react';
import { SalesRecord } from '../types';
import {
  calculateCategorySummaries,
  calculateStoreSummaries,
  calculateKPIMetrics,
  formatCurrency,
  formatPercent
} from '../utils/calculations';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import {
  PackageX,
  RotateCcw,
  AlertTriangle,
  ShieldAlert,
  Percent,
  CheckCircle2
} from 'lucide-react';

interface InventoryStockoutTabProps {
  filteredData: SalesRecord[];
}

export const InventoryStockoutTab: React.FC<InventoryStockoutTabProps> = ({ filteredData }) => {
  const kpi = calculateKPIMetrics(filteredData);
  const categories = calculateCategorySummaries(filteredData);
  const stores = calculateStoreSummaries(filteredData);

  // High stockout risk categories & stores
  const highStockoutCategories = [...categories].sort((a, b) => b.stockoutDays - a.stockoutDays);
  const highStockoutStores = stores.filter((s) => s.stockoutDays >= 8).sort((a, b) => b.stockoutDays - a.stockoutDays);

  // High return rate categories (> 7%)
  const highReturnCategories = categories.filter((c) => c.returnRate > 7).sort((a, b) => b.returnRate - a.returnRate);

  return (
    <div className="space-y-6">
      {/* 1. Inventory Risk Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Stockout Days
            </span>
            <div className="p-1.5 bg-rose-50 text-rose-600 rounded-lg">
              <PackageX className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 mb-1">
            {kpi.totalStockoutDays} <span className="text-xs font-normal text-slate-500">days</span>
          </div>
          <p className="text-xs text-slate-500">Avg {kpi.avgStockoutDays.toFixed(1)} stockout days/record</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              High Stockout Incidents
            </span>
            <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 mb-1">
            {kpi.highStockoutCount} <span className="text-xs font-normal text-slate-500">weeks</span>
          </div>
          <p className="text-xs text-slate-500">Records with &ge; 3 stockout days</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Overall Return Rate
            </span>
            <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
              <RotateCcw className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 mb-1">
            {formatPercent(kpi.returnRate)}
          </div>
          <p className="text-xs text-slate-500">Total {formatCurrency(kpi.totalReturnAmount)} returned</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Discount Markdown Rate
            </span>
            <div className="p-1.5 bg-teal-50 text-teal-600 rounded-lg">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 mb-1">
            {formatPercent(kpi.discountRate)}
          </div>
          <p className="text-xs text-slate-500">{formatCurrency(kpi.totalDiscountAmount)} in discounts</p>
        </div>
      </div>

      {/* 2. Charts Row: Stockout Days per Category & Return Rate Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stockout Days per Category Chart */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center space-x-2 mb-4">
            <div className="p-1.5 bg-rose-50 text-rose-600 rounded-lg">
              <PackageX className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Stockout Risk by Category</h3>
              <p className="text-xs text-slate-500">Total cumulative stockout days across product lines</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={highStockoutCategories} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} />
                <Tooltip
                  formatter={(val: any) => [`${val} days`, 'Stockout Days']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="stockoutDays" fill="#f43f5e" radius={[6, 6, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Return Rate & Discount Rate Comparison */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center space-x-2 mb-4">
            <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Return Rate vs Discount Rate %</h3>
              <p className="text-xs text-slate-500">Margin pressure from returns & promotional discounts</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categories} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} />
                <YAxis tickFormatter={(v) => `${v}%`} tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} />
                <Tooltip
                  formatter={(val: any, name: any) => [formatPercent(val as number), name === 'returnRate' ? 'Return Rate' : 'Discount Rate']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                />
                <Legend formatter={(val) => (val === 'returnRate' ? 'Return Rate (%)' : 'Discount Rate (%)')} />
                <Bar dataKey="returnRate" fill="#f59e0b" radius={[6, 6, 0, 0]} barSize={20} />
                <Bar dataKey="discountRate" fill="#0d9488" radius={[6, 6, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 3. Deep-Dive Tables: High Risk Stockout Stores & High Return Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* High Stockout Risk Stores */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center space-x-2 mb-3">
            <ShieldAlert className="w-5 h-5 text-rose-600" />
            <h3 className="text-base font-bold text-slate-900">Stores with High Stockout Days</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-2.5 px-3">Store</th>
                  <th className="py-2.5 px-3">Region</th>
                  <th className="py-2.5 px-3 text-right">Net Sales</th>
                  <th className="py-2.5 px-3 text-right">Stockout Days</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {highStockoutStores.slice(0, 6).map((st) => (
                  <tr key={st.storeId} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-bold text-slate-900">{st.storeName}</td>
                    <td className="py-2.5 px-3 text-slate-600">{st.region}</td>
                    <td className="py-2.5 px-3 text-right font-semibold">{formatCurrency(st.netSales)}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-rose-600">
                      <span className="px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200">
                        {st.stockoutDays} days
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* High Return Rate Categories */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center space-x-2 mb-3">
            <RotateCcw className="w-5 h-5 text-amber-600" />
            <h3 className="text-base font-bold text-slate-900">High Return Rate Categories</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3 text-right">Net Sales</th>
                  <th className="py-2.5 px-3 text-right">Return ($)</th>
                  <th className="py-2.5 px-3 text-right">Return Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {categories.map((c) => (
                  <tr key={c.category} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-bold text-slate-900">{c.category}</td>
                    <td className="py-2.5 px-3 text-right font-semibold">{formatCurrency(c.netSales)}</td>
                    <td className="py-2.5 px-3 text-right text-slate-600">{formatCurrency(c.returnAmount)}</td>
                    <td className="py-2.5 px-3 text-right font-bold">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] ${
                          c.returnRate > 7.5
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {formatPercent(c.returnRate)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
