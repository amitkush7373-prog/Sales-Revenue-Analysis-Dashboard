import React, { useState } from 'react';
import { useDashboardData } from './hooks/useDashboardData';
import { useTheme } from './hooks/useTheme';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { FilterPanel } from './components/FilterPanel';
import { FileUploaderModal } from './components/FileUploaderModal';
import { ReportExportModal } from './components/ReportExportModal';

// Views
import { OverviewView } from './views/OverviewView';
import { SalesRevenueView } from './views/SalesRevenueView';
import { CategoryRegionalView } from './views/CategoryRegionalView';
import { ProductPerformanceView } from './views/ProductPerformanceView';
import { SalesTeamView } from './views/SalesTeamView';
import { InsightsView } from './views/InsightsView';
import { DataExplorerView } from './views/DataExplorerView';

export function App() {
  const { theme, toggleTheme, isDark } = useTheme();
  const [activeTab, setActiveTab] = useState('overview');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const {
    rawNormalizedData,
    filteredData,
    dataInfo,
    currency,
    setCurrency,
    timeGranularity,
    setTimeGranularity,
    productSortBy,
    setProductSortBy,
    filters,
    filterOptions,
    setFilter,
    toggleMultiFilter,
    resetFilters,
    hasActiveFilters,
    activeFiltersCount,
    kpis,
    timeSeries,
    categories,
    regions,
    products,
    salesReps,
    customerSegments,
    insights,
    loadCustomData,
    loadDemoData,
    clearData
  } = useDashboardData();

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        dataInfo={dataInfo}
        totalRecords={rawNormalizedData.length}
        filteredRecords={filteredData.length}
        mobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        {/* Top Sticky Header */}
        <Header
          dataInfo={dataInfo}
          currency={currency}
          onCurrencyChange={setCurrency}
          onOpenUpload={() => setIsUploadOpen(true)}
          onLoadDemo={loadDemoData}
          onOpenExport={() => setIsExportOpen(true)}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />

        {/* Scrollable Dashboard Body */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
          {/* Universal Filter Slicers Bar */}
          <FilterPanel
            filters={filters}
            filterOptions={filterOptions}
            setFilter={setFilter}
            toggleMultiFilter={toggleMultiFilter}
            resetFilters={resetFilters}
            hasActiveFilters={hasActiveFilters}
            totalRecords={rawNormalizedData.length}
            filteredRecords={filteredData.length}
          />

          {/* Active View Container */}
          <div className="min-h-[500px]">
            {activeTab === 'overview' && (
              <OverviewView
                data={filteredData}
                kpis={kpis}
                timeSeries={timeSeries}
                categories={categories}
                regions={regions}
                products={products}
                insights={insights}
                currency={currency}
                onSelectTab={setActiveTab}
                onOpenUpload={() => setIsUploadOpen(true)}
                onLoadDemo={loadDemoData}
                onResetFilters={resetFilters}
                hasActiveFilters={hasActiveFilters}
              />
            )}

            {activeTab === 'trends' && (
              <SalesRevenueView
                data={filteredData}
                timeSeries={timeSeries}
                timeGranularity={timeGranularity}
                setTimeGranularity={setTimeGranularity}
                currency={currency}
                hasActiveFilters={hasActiveFilters}
                onResetFilters={resetFilters}
                onOpenUpload={() => setIsUploadOpen(true)}
                onLoadDemo={loadDemoData}
              />
            )}

            {activeTab === 'categoryRegional' && (
              <CategoryRegionalView
                data={filteredData}
                categories={categories}
                regions={regions}
                currency={currency}
                hasActiveFilters={hasActiveFilters}
                onResetFilters={resetFilters}
                onOpenUpload={() => setIsUploadOpen(true)}
                onLoadDemo={loadDemoData}
              />
            )}

            {activeTab === 'products' && (
              <ProductPerformanceView
                data={filteredData}
                products={products}
                productSortBy={productSortBy}
                setProductSortBy={setProductSortBy}
                currency={currency}
                hasActiveFilters={hasActiveFilters}
                onResetFilters={resetFilters}
                onOpenUpload={() => setIsUploadOpen(true)}
                onLoadDemo={loadDemoData}
              />
            )}

            {activeTab === 'salesTeam' && (
              <SalesTeamView
                data={filteredData}
                salesReps={salesReps}
                customerSegments={customerSegments}
                currency={currency}
                hasActiveFilters={hasActiveFilters}
                onResetFilters={resetFilters}
                onOpenUpload={() => setIsUploadOpen(true)}
                onLoadDemo={loadDemoData}
              />
            )}

            {activeTab === 'insights' && (
              <InsightsView
                data={filteredData}
                insights={insights}
                kpis={kpis}
                currency={currency}
                hasActiveFilters={hasActiveFilters}
                onResetFilters={resetFilters}
                onOpenUpload={() => setIsUploadOpen(true)}
                onLoadDemo={loadDemoData}
              />
            )}

            {activeTab === 'dataExplorer' && (
              <DataExplorerView
                data={filteredData}
                currency={currency}
                hasActiveFilters={hasActiveFilters}
                onResetFilters={resetFilters}
                onOpenUpload={() => setIsUploadOpen(true)}
                onLoadDemo={loadDemoData}
                onOpenExport={() => setIsExportOpen(true)}
              />
            )}
          </div>
        </main>
      </div>

      {/* Upload File Modal */}
      <FileUploaderModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onDataLoaded={loadCustomData}
      />

      {/* Export Report Modal */}
      <ReportExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        data={filteredData}
        kpis={kpis}
        categories={categories}
        regions={regions}
        products={products}
        insights={insights}
        currency={currency}
        dataInfo={dataInfo}
      />
    </div>
  );
}

export default App;
