import React, { useState, useMemo } from 'react';
import { SalesRecord, StoreMaster, FilterState } from './types';
import { generateSampleSalesData, INITIAL_STORES } from './data/sampleData';
import { filterSalesData, calculateKPIMetrics } from './utils/calculations';
import { exportToExcel } from './utils/excelUtils';

import { Navbar } from './components/Navbar';
import { FilterBar } from './components/FilterBar';
import { KPICards } from './components/KPICards';
import { OverviewTab } from './components/OverviewTab';
import { StorePerformanceTab } from './components/StorePerformanceTab';
import { InventoryStockoutTab } from './components/InventoryStockoutTab';
import { BusinessInsightsTab } from './components/BusinessInsightsTab';
import { RawDataTable } from './components/RawDataTable';
import { DataUploadModal } from './components/DataUploadModal';

export default function App() {
  // Pre-load default 1,920 sample dataset
  const [salesData, setSalesData] = useState<SalesRecord[]>(() => generateSampleSalesData());
  const [storeMasters, setStoreMasters] = useState<StoreMaster[]>(INITIAL_STORES);
  const [isCustomData, setIsCustomData] = useState(false);

  // App UI State
  const [activeTab, setActiveTab] = useState<'overview' | 'stores' | 'inventory' | 'insights' | 'rawdata'>('overview');
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  // Filters State
  const [filters, setFilters] = useState<FilterState>({
    weeks: [],
    regions: [],
    stores: [],
    cities: [],
    storeFormats: [],
    categories: [],
    searchQuery: ''
  });

  // Filtered dataset
  const filteredData = useMemo(() => filterSalesData(salesData, filters), [salesData, filters]);
  const kpi = useMemo(() => calculateKPIMetrics(filteredData), [filteredData]);

  const handleResetFilters = () => {
    setFilters({
      weeks: [],
      regions: [],
      stores: [],
      cities: [],
      storeFormats: [],
      categories: [],
      searchQuery: ''
    });
  };

  const handleResetSampleData = () => {
    setSalesData(generateSampleSalesData());
    setStoreMasters(INITIAL_STORES);
    setIsCustomData(false);
    handleResetFilters();
  };

  const handleCustomDataUploaded = (newSales?: SalesRecord[], newStores?: StoreMaster[]) => {
    if (newSales && newSales.length > 0) {
      setSalesData(newSales);
      setIsCustomData(true);
    }
    if (newStores && newStores.length > 0) {
      setStoreMasters(newStores);
    }
    handleResetFilters();
  };

  const handleExportData = () => {
    exportToExcel(filteredData, `Retail_Sales_Intelligence_Export_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans antialiased flex flex-col">
      {/* Navbar Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        recordCount={salesData.length}
        isCustomData={isCustomData}
        onOpenUpload={() => setIsUploadOpen(true)}
        onResetData={handleResetSampleData}
        onExportData={handleExportData}
      />

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Interactive Filter Bar */}
        <FilterBar
          allRecords={salesData}
          filters={filters}
          setFilters={setFilters}
          onResetFilters={handleResetFilters}
          filteredCount={filteredData.length}
          totalCount={salesData.length}
        />

        {/* Global KPI Cards */}
        <KPICards kpi={kpi} />

        {/* Tab Content Display */}
        {activeTab === 'overview' && (
          <OverviewTab
            filteredData={filteredData}
            onNavigateToTab={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'stores' && (
          <StorePerformanceTab
            filteredData={filteredData}
            storeMasters={storeMasters}
          />
        )}

        {activeTab === 'inventory' && (
          <InventoryStockoutTab filteredData={filteredData} />
        )}

        {activeTab === 'insights' && (
          <BusinessInsightsTab filteredData={filteredData} />
        )}

        {activeTab === 'rawdata' && (
          <RawDataTable data={filteredData} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            Retail Sales Intelligence Dashboard &bull; Multi-region performance analytics
          </div>
          <div className="text-slate-400">
            Powered by React 19, Tailwind CSS & Recharts
          </div>
        </div>
      </footer>

      {/* File Upload Modal */}
      <DataUploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onDataUploaded={handleCustomDataUploaded}
      />
    </div>
  );
}
