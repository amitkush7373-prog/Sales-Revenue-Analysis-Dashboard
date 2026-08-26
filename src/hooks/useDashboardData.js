import { useState, useMemo, useCallback } from 'react';
import { DEMO_SALES_DATA, generateEnterpriseSalesData } from '../data/sampleDatasets.js';
import {
  normalizeDataset,
  calculateKPIs,
  calculateTimeSeries,
  calculateCategoryBreakdown,
  calculateRegionalBreakdown,
  calculateProductLeaderboard,
  calculateSalesReps,
  calculateCustomerSegments
} from '../utils/dataProcessor.js';
import { generateBusinessInsights } from '../utils/insightsEngine.js';

const INITIAL_FILTERS = {
  datePreset: 'all', // 'all', 'last30', 'last90', 'thisYear', 'lastYear', 'custom'
  startDate: '',
  endDate: '',
  categories: [],
  regions: [],
  products: [],
  salespersons: [],
  searchQuery: '',
  minRevenue: 0
};

export function useDashboardData() {
  const [currency, setCurrency] = useState('USD');
  const [timeGranularity, setTimeGranularity] = useState('month'); // 'day', 'week', 'month', 'quarter', 'year'
  const [productSortBy, setProductSortBy] = useState('revenue'); // 'revenue', 'quantity', 'profit', 'orders'
  
  // Dataset storage
  const [dataInfo, setDataInfo] = useState({
    name: 'Enterprise Tech & Global Sales Dataset (2024-2025)',
    type: 'demo',
    recordCount: DEMO_SALES_DATA.length,
    uploadedAt: new Date().toLocaleDateString()
  });

  const [rawNormalizedData, setRawNormalizedData] = useState(() => DEMO_SALES_DATA);

  // Filters State
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  // Available unique filter options
  const filterOptions = useMemo(() => {
    if (!rawNormalizedData || rawNormalizedData.length === 0) {
      return { categories: [], regions: [], products: [], salespersons: [], dateRange: { min: '', max: '' } };
    }

    const categories = Array.from(new Set(rawNormalizedData.map(d => d.category).filter(Boolean))).sort();
    const regions = Array.from(new Set(rawNormalizedData.map(d => d.region).filter(Boolean))).sort();
    const products = Array.from(new Set(rawNormalizedData.map(d => d.product).filter(Boolean))).sort();
    const salespersons = Array.from(new Set(rawNormalizedData.map(d => d.salesperson).filter(Boolean))).sort();
    
    const dates = rawNormalizedData.map(d => d.date).sort();
    const minDate = dates[0] || '';
    const maxDate = dates[dates.length - 1] || '';

    return {
      categories,
      regions,
      products,
      salespersons,
      dateRange: { min: minDate, max: maxDate }
    };
  }, [rawNormalizedData]);

  // Set individual filter
  const setFilter = useCallback((key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  // Multi-select toggle
  const toggleMultiFilter = useCallback((key, item) => {
    setFilters(prev => {
      const currentList = prev[key] || [];
      const exists = currentList.includes(item);
      const updated = exists ? currentList.filter(x => x !== item) : [...currentList, item];
      return { ...prev, [key]: updated };
    });
  }, []);

  // Reset all filters
  const resetFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
  }, []);

  // Check if any filter is actively constraining data
  const hasActiveFilters = useMemo(() => {
    return (
      filters.datePreset !== 'all' ||
      filters.startDate !== '' ||
      filters.endDate !== '' ||
      filters.categories.length > 0 ||
      filters.regions.length > 0 ||
      filters.products.length > 0 ||
      filters.salespersons.length > 0 ||
      filters.searchQuery !== '' ||
      filters.minRevenue > 0
    );
  }, [filters]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.datePreset !== 'all' || filters.startDate || filters.endDate) count++;
    if (filters.categories.length > 0) count += filters.categories.length;
    if (filters.regions.length > 0) count += filters.regions.length;
    if (filters.products.length > 0) count += filters.products.length;
    if (filters.salespersons.length > 0) count += filters.salespersons.length;
    if (filters.searchQuery) count++;
    if (filters.minRevenue > 0) count++;
    return count;
  }, [filters]);

  // Filtered dataset computation
  const filteredData = useMemo(() => {
    if (!rawNormalizedData) return [];

    let result = rawNormalizedData;

    // Date filtering
    if (filters.datePreset !== 'all' && filterOptions.dateRange.max) {
      const maxD = new Date(filterOptions.dateRange.max);
      let minDateFilter = null;

      if (filters.datePreset === 'last30') {
        minDateFilter = new Date(maxD.getTime() - 30 * 24 * 60 * 60 * 1000);
      } else if (filters.datePreset === 'last90') {
        minDateFilter = new Date(maxD.getTime() - 90 * 24 * 60 * 60 * 1000);
      } else if (filters.datePreset === 'thisYear') {
        minDateFilter = new Date(maxD.getFullYear(), 0, 1);
      } else if (filters.datePreset === 'lastYear') {
        const lastYear = maxD.getFullYear() - 1;
        result = result.filter(d => d.year === lastYear);
      }

      if (minDateFilter) {
        const minStr = minDateFilter.toISOString().split('T')[0];
        result = result.filter(d => d.date >= minStr);
      }
    } else if (filters.datePreset === 'custom') {
      if (filters.startDate) {
        result = result.filter(d => d.date >= filters.startDate);
      }
      if (filters.endDate) {
        result = result.filter(d => d.date <= filters.endDate);
      }
    }

    // Categories
    if (filters.categories.length > 0) {
      result = result.filter(d => filters.categories.includes(d.category));
    }

    // Regions
    if (filters.regions.length > 0) {
      result = result.filter(d => filters.regions.includes(d.region));
    }

    // Products
    if (filters.products.length > 0) {
      result = result.filter(d => filters.products.includes(d.product));
    }

    // Salespersons
    if (filters.salespersons.length > 0) {
      result = result.filter(d => filters.salespersons.includes(d.salesperson));
    }

    // Min Revenue
    if (filters.minRevenue > 0) {
      result = result.filter(d => (d.revenue || 0) >= filters.minRevenue);
    }

    // Global search query
    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase();
      result = result.filter(d => 
        (d.orderId && d.orderId.toLowerCase().includes(q)) ||
        (d.product && d.product.toLowerCase().includes(q)) ||
        (d.category && d.category.toLowerCase().includes(q)) ||
        (d.customer && d.customer.toLowerCase().includes(q)) ||
        (d.salesperson && d.salesperson.toLowerCase().includes(q)) ||
        (d.region && d.region.toLowerCase().includes(q)) ||
        (d.country && d.country.toLowerCase().includes(q))
      );
    }

    return result;
  }, [rawNormalizedData, filters, filterOptions]);

  // Dynamic Aggregations
  const kpis = useMemo(() => calculateKPIs(filteredData), [filteredData]);
  const timeSeries = useMemo(() => calculateTimeSeries(filteredData, timeGranularity), [filteredData, timeGranularity]);
  const categories = useMemo(() => calculateCategoryBreakdown(filteredData), [filteredData]);
  const regions = useMemo(() => calculateRegionalBreakdown(filteredData), [filteredData]);
  const products = useMemo(() => calculateProductLeaderboard(filteredData, productSortBy), [filteredData, productSortBy]);
  const salesReps = useMemo(() => calculateSalesReps(filteredData), [filteredData]);
  const customerSegments = useMemo(() => calculateCustomerSegments(filteredData), [filteredData]);

  // AI-Style Business Insights
  const insights = useMemo(() => {
    return generateBusinessInsights(filteredData, kpis, timeSeries, categories, regions, products, currency);
  }, [filteredData, kpis, timeSeries, categories, regions, products, currency]);

  // Handler for custom file upload
  const loadCustomData = useCallback((parsedData, fileMeta = {}, customMapping = null) => {
    const normalized = normalizeDataset(parsedData, customMapping);
    setRawNormalizedData(normalized);
    setDataInfo({
      name: fileMeta.name || 'Imported Sales Dataset',
      type: 'upload',
      recordCount: normalized.length,
      uploadedAt: new Date().toLocaleDateString(),
      fileSize: fileMeta.size ? `${(fileMeta.size / 1024).toFixed(1)} KB` : undefined
    });
    setFilters(INITIAL_FILTERS);
  }, []);

  // Reload demo sample data
  const loadDemoData = useCallback(() => {
    const freshDemo = generateEnterpriseSalesData();
    setRawNormalizedData(freshDemo);
    setDataInfo({
      name: 'Enterprise Tech & Global Sales Dataset (2024-2025)',
      type: 'demo',
      recordCount: freshDemo.length,
      uploadedAt: new Date().toLocaleDateString()
    });
    setFilters(INITIAL_FILTERS);
  }, []);

  // Clear dataset (for testing empty states)
  const clearData = useCallback(() => {
    setRawNormalizedData([]);
    setDataInfo({
      name: 'Empty Workspace',
      type: 'none',
      recordCount: 0,
      uploadedAt: ''
    });
    setFilters(INITIAL_FILTERS);
  }, []);

  return {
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
  };
}
