import React, { useState } from 'react';
import { SalesRecord, StoreMaster } from '../types';
import {
  calculateStoreSummaries,
  calculateRegionSummaries,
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
  Cell
} from 'recharts';
import {
  Store,
  Trophy,
  AlertTriangle,
  Building2,
  CheckCircle2,
  XCircle,
  Search,
  Users
} from 'lucide-react';

interface StorePerformanceTabProps {
  filteredData: SalesRecord[];
  storeMasters: StoreMaster[];
}

export const StorePerformanceTab: React.FC<StorePerformanceTabProps> = ({
  filteredData,
  storeMasters
}) => {
  const storeSummaries = calculateStoreSummaries(filteredData);
  const regionSummaries = calculateRegionSummaries(filteredData);

  const [storeSearch, setStoreSearch] = useState('');
  const [formatFilter, setFormatFilter] = useState('ALL');

  // Top 5 & Bottom 5 Stores
  const topStores = [...storeSummaries].sort((a, b) => b.netSales - a.netSales).slice(0, 5);
  const bottomStores = [...storeSummaries].sort((a, b) => a.netSales - b.netSales).slice(0, 5);

  // Target Miss List
  const targetMissStores = storeSummaries.filter((s) => !s.isMeetingTarget);
  const targetMetStores = storeSummaries.filter((s) => s.isMeetingTarget);

  // Store Format Breakdown
  const formatMap = new Map<string, { count: number; net: number; target: number; atv: number; tx: number }>();
  for (const s of storeSummaries) {
    if (!formatMap.has(s.storeFormat)) {
      formatMap.set(s.storeFormat, { count: 0, net: 0, target: 0, atv: 0, tx: 0 });
    }
    const fmt = formatMap.get(s.storeFormat)!;
    fmt.count++;
    fmt.net += s.netSales;
    fmt.target += s.targetSales;
  }
  const formatMetrics = Array.from(formatMap.entries()).map(([fmt, data]) => ({
    format: fmt,
    count: data.count,
    netSales: data.net,
    targetSales: data.target,
    achievement: data.target > 0 ? (data.net / data.target) * 100 : 0
  }));

  // Filtered store master table
  const filteredStoreList = storeSummaries.filter((s) => {
    const matchQuery =
      s.storeName.toLowerCase().includes(storeSearch.toLowerCase()) ||
      s.storeId.toLowerCase().includes(storeSearch.toLowerCase()) ||
      s.city.toLowerCase().includes(storeSearch.toLowerCase()) ||
      s.region.toLowerCase().includes(storeSearch.toLowerCase());
    const matchFormat = formatFilter === 'ALL' || s.storeFormat === formatFilter;
    return matchQuery && matchFormat;
  });

  return (
    <div className="space-y-6">
      {/* 1. Store Format Overview Header Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {formatMetrics.map((f) => (
          <div key={f.format} className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                {f.format} ({f.count} stores)
              </span>
              <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-md">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-xl font-bold text-slate-900 mb-1">
              {formatCurrency(f.netSales)}
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Target Achieved:</span>
              <span
                className={`font-semibold ${
                  f.achievement >= 100 ? 'text-emerald-600' : 'text-amber-600'
                }`}
              >
                {formatPercent(f.achievement)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* 2. Top & Bottom Store Leaderboards Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 5 Performers Chart */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center space-x-2 mb-4">
            <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Top 5 Stores by Net Sales</h3>
              <p className="text-xs text-slate-500">Highest revenue generating retail outlets</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topStores} layout="vertical" margin={{ top: 0, right: 15, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" tickFormatter={(val) => formatCurrency(val)} tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} />
                <YAxis dataKey="storeName" type="category" tick={{ fontSize: 11, fill: '#1e293b', fontWeight: 600 }} axisLine={false} tickLine={false} width={120} />
                <Tooltip
                  formatter={(val: any) => [formatCurrency(val as number), 'Net Sales']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="netSales" fill="#10b981" radius={[0, 6, 6, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bottom 5 Stores Chart (Need Operational Attention) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center space-x-2 mb-4">
            <div className="p-1.5 bg-rose-50 text-rose-600 rounded-lg">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Bottom 5 Stores (Sales Lag)</h3>
              <p className="text-xs text-slate-500">Lowest revenue stores requiring manager action</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bottomStores} layout="vertical" margin={{ top: 0, right: 15, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" tickFormatter={(val) => formatCurrency(val)} tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} />
                <YAxis dataKey="storeName" type="category" tick={{ fontSize: 11, fill: '#1e293b', fontWeight: 600 }} axisLine={false} tickLine={false} width={120} />
                <Tooltip
                  formatter={(val: any) => [formatCurrency(val as number), 'Net Sales']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="netSales" fill="#f43f5e" radius={[0, 6, 6, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 3. Target Achievement Gap Matrix Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Store Performance & Target Gap Matrix</h3>
            <p className="text-xs text-slate-500">
              Detailed list of stores, net sales, target achievements, ATV, and shortfall gaps
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search store name..."
                value={storeSearch}
                onChange={(e) => setStoreSearch(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
              />
            </div>

            <select
              value={formatFilter}
              onChange={(e) => setFormatFilter(e.target.value)}
              className="py-1.5 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700"
            >
              <option value="ALL">All Formats</option>
              <option value="Flagship">Flagship</option>
              <option value="Hypermarket">Hypermarket</option>
              <option value="Supermarket">Supermarket</option>
              <option value="Express">Express</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Store</th>
                <th className="py-3 px-4">Region & City</th>
                <th className="py-3 px-4">Format</th>
                <th className="py-3 px-4 text-right">Net Sales ($)</th>
                <th className="py-3 px-4 text-right">Target Sales ($)</th>
                <th className="py-3 px-4 text-right">Target %</th>
                <th className="py-3 px-4 text-right">Target Gap ($)</th>
                <th className="py-3 px-4 text-right">ATV ($)</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredStoreList.map((st) => (
                <tr key={st.storeId} className="hover:bg-slate-50/80 transition">
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{st.storeName}</div>
                    <div className="text-[10px] text-slate-400">{st.storeId}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-slate-800 font-semibold">{st.region}</span>
                    <span className="text-slate-400 text-[10px] block">{st.city}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                      {st.storeFormat}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-slate-900">
                    {formatCurrency(st.netSales)}
                  </td>
                  <td className="py-3 px-4 text-right text-slate-500">
                    {formatCurrency(st.targetSales)}
                  </td>
                  <td className="py-3 px-4 text-right font-bold">
                    <span
                      className={`px-2 py-0.5 rounded-md ${
                        st.targetAchievement >= 100
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {formatPercent(st.targetAchievement)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-semibold">
                    <span className={st.gap >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                      {st.gap >= 0 ? '+' : ''}
                      {formatCurrency(st.gap)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right text-slate-700 font-semibold">
                    {formatCurrency(st.atv)}
                  </td>
                  <td className="py-3 px-4 text-center">
                    {st.isMeetingTarget ? (
                      <span className="inline-flex items-center text-emerald-600 font-bold text-[10px] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3 mr-1" /> Met
                      </span>
                    ) : (
                      <span className="inline-flex items-center text-rose-600 font-bold text-[10px] bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full">
                        <XCircle className="w-3 h-3 mr-1" /> Missed
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
