import React, { useState } from 'react';
import { SalesRecord } from '../types';
import { formatCurrency, formatPercent } from '../utils/calculations';
import { exportToExcel } from '../utils/excelUtils';
import {
  Download,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Search,
  Table
} from 'lucide-react';

interface RawDataTableProps {
  data: SalesRecord[];
}

type SortField = 'week' | 'storeName' | 'region' | 'category' | 'netSales' | 'targetSales' | 'returnRate' | 'stockoutDays';

export const RawDataTable: React.FC<RawDataTableProps> = ({ data }) => {
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [sortField, setSortField] = useState<SortField>('netSales');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const filtered = data.filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.storeName.toLowerCase().includes(q) ||
      item.storeId.toLowerCase().includes(q) ||
      item.city.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.region.toLowerCase().includes(q) ||
      item.week.toLowerCase().includes(q)
    );
  });

  const sorted = [...filtered].sort((a, b) => {
    let valA: any = a[sortField as keyof SalesRecord];
    let valB: any = b[sortField as keyof SalesRecord];

    if (sortField === 'returnRate') {
      valA = a.netSales > 0 ? (a.returnAmount / a.netSales) * 100 : 0;
      valB = b.netSales > 0 ? (b.returnAmount / b.netSales) * 100 : 0;
    }

    if (typeof valA === 'string') {
      return sortOrder === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
    }
    return sortOrder === 'asc' ? valA - valB : valB - valA;
  });

  const totalPages = Math.ceil(sorted.length / pageSize) || 1;
  const paginated = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
      {/* Header Controls */}
      <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
            <Table className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Raw Weekly Sales Records</h3>
            <p className="text-xs text-slate-500">
              Showing {sorted.length.toLocaleString()} records (Filtered)
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Filter current view..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
            />
          </div>

          <button
            onClick={() => exportToExcel(sorted, 'Retail_Weekly_Sales_Export.xlsx')}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV/XLSX</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-700">
          <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
            <tr>
              <th className="py-3 px-4 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('week')}>
                <div className="flex items-center space-x-1">
                  <span>Week</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-3 px-4 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('storeName')}>
                <div className="flex items-center space-x-1">
                  <span>Store Name</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-3 px-4 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('region')}>
                <div className="flex items-center space-x-1">
                  <span>Region / City</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-3 px-4 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('category')}>
                <div className="flex items-center space-x-1">
                  <span>Category</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-3 px-4 text-right cursor-pointer hover:bg-slate-100" onClick={() => handleSort('netSales')}>
                <div className="flex items-center justify-end space-x-1">
                  <span>Net Sales ($)</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-3 px-4 text-right cursor-pointer hover:bg-slate-100" onClick={() => handleSort('targetSales')}>
                <div className="flex items-center justify-end space-x-1">
                  <span>Target ($)</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-3 px-4 text-right cursor-pointer hover:bg-slate-100" onClick={() => handleSort('returnRate')}>
                <div className="flex items-center justify-end space-x-1">
                  <span>Return Rate</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
              <th className="py-3 px-4 text-center cursor-pointer hover:bg-slate-100" onClick={() => handleSort('stockoutDays')}>
                <div className="flex items-center justify-center space-x-1">
                  <span>Stockout Days</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-400" />
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium">
            {paginated.map((r) => {
              const returnRate = r.netSales > 0 ? (r.returnAmount / r.netSales) * 100 : 0;
              const targetAch = r.targetSales > 0 ? (r.netSales / r.targetSales) * 100 : 0;

              return (
                <tr key={r.id} className="hover:bg-slate-50 transition">
                  <td className="py-3 px-4 font-bold text-indigo-600">{r.week}</td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{r.storeName}</div>
                    <div className="text-[10px] text-slate-400">{r.storeId} &bull; {r.storeFormat}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-800">{r.region}</div>
                    <div className="text-[10px] text-slate-400">{r.city}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700">
                      {r.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-slate-900">
                    {formatCurrency(r.netSales)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span className="text-slate-600">{formatCurrency(r.targetSales)}</span>
                    <span
                      className={`block text-[10px] font-bold ${
                        targetAch >= 100 ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      ({formatPercent(targetAch)})
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-semibold">
                    <span className={returnRate > 7.5 ? 'text-amber-600 font-bold' : 'text-slate-700'}>
                      {formatPercent(returnRate)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center font-bold">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] ${
                        r.stockoutDays >= 3
                          ? 'bg-rose-50 text-rose-600 border border-rose-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {r.stockoutDays} d
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
        <div className="flex items-center space-x-2">
          <span>Rows per page:</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="bg-white border border-slate-200 rounded-md px-2 py-1"
          >
            <option value={15}>15</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>

        <div className="flex items-center space-x-3 font-medium">
          <span>
            Page {currentPage} of {totalPages} ({sorted.length.toLocaleString()} items)
          </span>

          <div className="flex items-center space-x-1">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-white disabled:opacity-40 transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
