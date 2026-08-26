import React, { useState, useRef, useEffect } from 'react';
import {
  Filter,
  Calendar,
  Layers,
  MapPin,
  Package,
  User,
  Search,
  RotateCcw,
  ChevronDown,
  X,
  Check,
  Sparkles
} from 'lucide-react';

/**
 * Dropdown Multi-Select Popover Component
 */
function MultiSelectDropdown({
  label,
  icon: Icon,
  options = [],
  selected = [],
  onToggle,
  onClear
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOptions = options.filter(opt =>
    String(opt).toLowerCase().includes(search.toLowerCase())
  );

  const hasSelected = selected.length > 0;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex h-9 items-center justify-between space-x-2 rounded-xl border px-3 text-xs font-semibold transition cursor-pointer ${
          hasSelected
            ? 'border-indigo-500 bg-indigo-50/70 text-indigo-900 dark:border-indigo-500/80 dark:bg-indigo-950/50 dark:text-indigo-200'
            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-850'
        }`}
      >
        <div className="flex items-center space-x-1.5 truncate max-w-[140px]">
          {Icon && <Icon className={`h-3.5 w-3.5 shrink-0 ${hasSelected ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />}
          <span className="truncate">
            {hasSelected ? `${label} (${selected.length})` : label}
          </span>
        </div>
        <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute left-0 mt-1.5 z-50 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900 dark:shadow-slate-950/80">
          <div className="relative mb-2">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder={`Search ${label}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-100"
            />
          </div>

          <div className="max-h-48 overflow-y-auto space-y-0.5 pr-1">
            {filteredOptions.length === 0 ? (
              <p className="py-2 text-center text-xs text-slate-400">No options found</p>
            ) : (
              filteredOptions.map((option) => {
                const isChecked = selected.includes(option);
                return (
                  <button
                    key={option}
                    onClick={() => onToggle(option)}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition cursor-pointer"
                  >
                    <span className="truncate pr-2">{option}</span>
                    <div
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                        isChecked
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-800'
                      }`}
                    >
                      {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {hasSelected && (
            <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center px-1">
              <span className="text-[11px] text-slate-500">{selected.length} selected</span>
              <button
                onClick={onClear}
                className="text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function FilterPanel({
  filters,
  filterOptions,
  setFilter,
  toggleMultiFilter,
  resetFilters,
  hasActiveFilters,
  totalRecords,
  filteredRecords
}) {
  const [showCustomDates, setShowCustomDates] = useState(filters.datePreset === 'custom');

  const datePresets = [
    { id: 'all', label: 'All Time' },
    { id: 'last30', label: 'Last 30 Days' },
    { id: 'last90', label: 'Last 90 Days' },
    { id: 'thisYear', label: 'This Year' },
    { id: 'lastYear', label: 'Last Year' },
    { id: 'custom', label: 'Custom Range' }
  ];

  const handleDatePresetChange = (presetId) => {
    setFilter('datePreset', presetId);
    if (presetId === 'custom') {
      setShowCustomDates(true);
    } else {
      setShowCustomDates(false);
      setFilter('startDate', '');
      setFilter('endDate', '');
    }
  };

  const percentageShown = totalRecords > 0 ? ((filteredRecords / totalRecords) * 100).toFixed(0) : 0;

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Filter dropdowns & controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Date Preset Selector */}
          <div className="relative">
            <select
              value={filters.datePreset}
              onChange={(e) => handleDatePresetChange(e.target.value)}
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 cursor-pointer"
            >
              {datePresets.map((p) => (
                <option key={p.id} value={p.id}>
                  📅 {p.label}
                </option>
              ))}
            </select>
          </div>

          {/* Category Dropdown */}
          <MultiSelectDropdown
            label="Category"
            icon={Layers}
            options={filterOptions.categories}
            selected={filters.categories}
            onToggle={(cat) => toggleMultiFilter('categories', cat)}
            onClear={() => setFilter('categories', [])}
          />

          {/* Region Dropdown */}
          <MultiSelectDropdown
            label="Region"
            icon={MapPin}
            options={filterOptions.regions}
            selected={filters.regions}
            onToggle={(reg) => toggleMultiFilter('regions', reg)}
            onClear={() => setFilter('regions', [])}
          />

          {/* Product Dropdown */}
          <MultiSelectDropdown
            label="Product"
            icon={Package}
            options={filterOptions.products}
            selected={filters.products}
            onToggle={(prod) => toggleMultiFilter('products', prod)}
            onClear={() => setFilter('products', [])}
          />

          {/* Salesperson Dropdown */}
          {filterOptions.salespersons.length > 0 && (
            <MultiSelectDropdown
              label="Sales Rep"
              icon={User}
              options={filterOptions.salespersons}
              selected={filters.salespersons}
              onToggle={(rep) => toggleMultiFilter('salespersons', rep)}
              onClear={() => setFilter('salespersons', [])}
            />
          )}

          {/* Reset Filters Button */}
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="inline-flex items-center space-x-1.5 h-9 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {/* Right: Quick Search Input & Stats */}
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-60">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search anything..."
              value={filters.searchQuery}
              onChange={(e) => setFilter('searchQuery', e.target.value)}
              className="h-9 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
            />
            {filters.searchQuery && (
              <button
                onClick={() => setFilter('searchQuery', '')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="hidden lg:flex items-center space-x-1.5 text-xs text-slate-500 dark:text-slate-400 shrink-0">
            <span className="font-semibold text-slate-900 dark:text-slate-200">
              {filteredRecords}
            </span>
            <span>of</span>
            <span>{totalRecords} orders</span>
            <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
              {percentageShown}%
            </span>
          </div>
        </div>
      </div>

      {/* Custom Date Range Picker when 'custom' is active */}
      {showCustomDates && (
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800/80 animate-fade-in">
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
            <Calendar className="h-3.5 w-3.5 text-indigo-500" />
            <span>Custom Date Range:</span>
          </div>
          <div className="flex items-center space-x-2">
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilter('startDate', e.target.value)}
              className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            />
            <span className="text-xs text-slate-400">to</span>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilter('endDate', e.target.value)}
              className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            />
          </div>
        </div>
      )}

      {/* Active Filter Tags / Pills */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800/60">
          <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 mr-1">
            Active:
          </span>

          {filters.datePreset !== 'all' && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
              📅 {datePresets.find(p => p.id === filters.datePreset)?.label || 'Custom Date'}
              <button onClick={() => handleDatePresetChange('all')} className="hover:text-indigo-900 dark:hover:text-indigo-100">
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          {filters.categories.map((cat) => (
            <span
              key={`cat-${cat}`}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
            >
              Category: {cat}
              <button onClick={() => toggleMultiFilter('categories', cat)} className="hover:text-blue-900 dark:hover:text-blue-100">
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}

          {filters.regions.map((reg) => (
            <span
              key={`reg-${reg}`}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
            >
              Region: {reg}
              <button onClick={() => toggleMultiFilter('regions', reg)} className="hover:text-emerald-900 dark:hover:text-emerald-100">
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}

          {filters.products.map((prod) => (
            <span
              key={`prod-${prod}`}
              className="inline-flex items-center gap-1 rounded-lg bg-purple-50 px-2 py-0.5 text-xs font-medium text-purple-700 dark:bg-purple-950/60 dark:text-purple-300"
            >
              Product: {prod}
              <button onClick={() => toggleMultiFilter('products', prod)} className="hover:text-purple-900 dark:hover:text-purple-100">
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}

          {filters.salespersons.map((rep) => (
            <span
              key={`rep-${rep}`}
              className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
            >
              Rep: {rep}
              <button onClick={() => toggleMultiFilter('salespersons', rep)} className="hover:text-amber-900 dark:hover:text-amber-100">
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}

          {filters.searchQuery && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              Query: "{filters.searchQuery}"
              <button onClick={() => setFilter('searchQuery', '')} className="hover:text-slate-900 dark:hover:text-slate-100">
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
