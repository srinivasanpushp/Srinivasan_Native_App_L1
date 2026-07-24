import React from 'react';
import { FilterState, SalesRecord } from '../types';
import { Filter, X, Search, RotateCcw } from 'lucide-react';

interface FilterBarProps {
  allRecords: SalesRecord[];
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  onResetFilters: () => void;
  filteredCount: number;
  totalCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  allRecords,
  filters,
  setFilters,
  onResetFilters,
  filteredCount,
  totalCount
}) => {
  // Extract unique filter options dynamically from current dataset
  const availableWeeks = Array.from(new Set(allRecords.map((r) => r.week))).sort((a: string, b: string) => {
    const na = parseInt(a.replace(/\D/g, '') || '0', 10);
    const nb = parseInt(b.replace(/\D/g, '') || '0', 10);
    return na - nb;
  });

  const availableRegions = ['North', 'South', 'East', 'West', 'Central'];

  const availableStores = Array.from(
    new Map(allRecords.map((r) => [r.storeId, `${r.storeName} (${r.storeId})`])).entries()
  ).sort((a: [string, string], b: [string, string]) => a[1].localeCompare(b[1]));

  const availableCities = Array.from(new Set(allRecords.map((r) => r.city))).sort();

  const availableFormats = ['Flagship', 'Hypermarket', 'Supermarket', 'Express'];

  const availableCategories = Array.from(new Set(allRecords.map((r) => r.category))).sort();

  const handleSelectChange = (
    key: keyof Omit<FilterState, 'searchQuery'>,
    value: string
  ) => {
    setFilters((prev) => {
      const currentList = prev[key];
      if (value === '') {
        return { ...prev, [key]: [] };
      }
      if (currentList.includes(value)) {
        return { ...prev, [key]: currentList.filter((v) => v !== value) };
      } else {
        return { ...prev, [key]: [...currentList, value] };
      }
    });
  };

  const removeSingleFilter = (key: keyof Omit<FilterState, 'searchQuery'>, val: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key].filter((v) => v !== val)
    }));
  };

  const activeFilterCount =
    filters.weeks.length +
    filters.regions.length +
    filters.stores.length +
    filters.cities.length +
    filters.storeFormats.length +
    filters.categories.length +
    (filters.searchQuery.trim() ? 1 : 0);

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-4 mb-6 transition-all">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-3 border-b border-slate-100">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
            <Filter className="w-4 h-4" />
          </div>
          <h2 className="text-sm font-semibold text-slate-800">Performance Filters</h2>
          <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
            Showing {filteredCount.toLocaleString()} of {totalCount.toLocaleString()} records
          </span>
        </div>

        {/* Global Search & Reset */}
        <div className="flex items-center space-x-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search store, city, category..."
              value={filters.searchQuery}
              onChange={(e) => setFilters((prev) => ({ ...prev, searchQuery: e.target.value }))}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white text-slate-800 placeholder-slate-400"
            />
            {filters.searchQuery && (
              <button
                onClick={() => setFilters((prev) => ({ ...prev, searchQuery: '' }))}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {activeFilterCount > 0 && (
            <button
              onClick={onResetFilters}
              className="flex items-center space-x-1 px-2.5 py-1.5 text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Select Control Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 pt-3">
        {/* Week Selector */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">Week</label>
          <select
            value=""
            onChange={(e) => handleSelectChange('weeks', e.target.value)}
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-indigo-500 text-slate-700"
          >
            <option value="">{filters.weeks.length ? `${filters.weeks.length} selected` : 'All Weeks'}</option>
            {availableWeeks.map((w) => (
              <option key={w} value={w}>
                {filters.weeks.includes(w) ? `✓ ${w}` : w}
              </option>
            ))}
          </select>
        </div>

        {/* Region Selector */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">Region</label>
          <select
            value=""
            onChange={(e) => handleSelectChange('regions', e.target.value)}
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-indigo-500 text-slate-700"
          >
            <option value="">{filters.regions.length ? `${filters.regions.length} selected` : 'All Regions'}</option>
            {availableRegions.map((r) => (
              <option key={r} value={r}>
                {filters.regions.includes(r) ? `✓ ${r}` : r}
              </option>
            ))}
          </select>
        </div>

        {/* Store Selector */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">Store</label>
          <select
            value=""
            onChange={(e) => handleSelectChange('stores', e.target.value)}
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-indigo-500 text-slate-700"
          >
            <option value="">{filters.stores.length ? `${filters.stores.length} selected` : 'All Stores'}</option>
            {availableStores.map(([id, label]) => (
              <option key={id} value={id}>
                {filters.stores.includes(id) ? `✓ ${label}` : label}
              </option>
            ))}
          </select>
        </div>

        {/* City Selector */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">City</label>
          <select
            value=""
            onChange={(e) => handleSelectChange('cities', e.target.value)}
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-indigo-500 text-slate-700"
          >
            <option value="">{filters.cities.length ? `${filters.cities.length} selected` : 'All Cities'}</option>
            {availableCities.map((c) => (
              <option key={c} value={c}>
                {filters.cities.includes(c) ? `✓ ${c}` : c}
              </option>
            ))}
          </select>
        </div>

        {/* Store Format Selector */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">Store Format</label>
          <select
            value=""
            onChange={(e) => handleSelectChange('storeFormats', e.target.value)}
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-indigo-500 text-slate-700"
          >
            <option value="">{filters.storeFormats.length ? `${filters.storeFormats.length} selected` : 'All Formats'}</option>
            {availableFormats.map((f) => (
              <option key={f} value={f}>
                {filters.storeFormats.includes(f) ? `✓ ${f}` : f}
              </option>
            ))}
          </select>
        </div>

        {/* Category Selector */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">Category</label>
          <select
            value=""
            onChange={(e) => handleSelectChange('categories', e.target.value)}
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-indigo-500 text-slate-700"
          >
            <option value="">{filters.categories.length ? `${filters.categories.length} selected` : 'All Categories'}</option>
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {filters.categories.includes(cat) ? `✓ ${cat}` : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Active Filter Badges */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-slate-100 mt-3">
          <span className="text-[11px] font-semibold text-slate-400 mr-1">Active Filters:</span>

          {filters.weeks.map((val) => (
            <span
              key={val}
              className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100"
            >
              <span>{val}</span>
              <button onClick={() => removeSingleFilter('weeks', val)} className="hover:text-indigo-900">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          {filters.regions.map((val) => (
            <span
              key={val}
              className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100"
            >
              <span>{val} Region</span>
              <button onClick={() => removeSingleFilter('regions', val)} className="hover:text-blue-900">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          {filters.stores.map((val) => (
            <span
              key={val}
              className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-100"
            >
              <span>Store: {val}</span>
              <button onClick={() => removeSingleFilter('stores', val)} className="hover:text-purple-900">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          {filters.cities.map((val) => (
            <span
              key={val}
              className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-100"
            >
              <span>City: {val}</span>
              <button onClick={() => removeSingleFilter('cities', val)} className="hover:text-emerald-900">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          {filters.storeFormats.map((val) => (
            <span
              key={val}
              className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-100"
            >
              <span>{val}</span>
              <button onClick={() => removeSingleFilter('storeFormats', val)} className="hover:text-amber-900">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          {filters.categories.map((val) => (
            <span
              key={val}
              className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-xs font-medium bg-teal-50 text-teal-700 border border-teal-100"
            >
              <span>{val}</span>
              <button onClick={() => removeSingleFilter('categories', val)} className="hover:text-teal-900">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          {filters.searchQuery.trim() && (
            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
              <span>Search: "{filters.searchQuery}"</span>
              <button onClick={() => setFilters((prev) => ({ ...prev, searchQuery: '' }))} className="hover:text-slate-900">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
};
