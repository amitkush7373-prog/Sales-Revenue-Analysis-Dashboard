import React, { useState, useMemo } from 'react';
import {
  Table,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  SlidersHorizontal,
  X,
  FileSpreadsheet,
  CheckCircle2,
  Calendar,
  DollarSign,
  User,
  Package,
  Layers,
  MapPin
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { formatCurrency, formatNumber, formatPercent } from '../utils/dataProcessor';
import { EmptyState } from '../components/EmptyState';

export function DataExplorerView({
  data = [],
  currency = 'USD',
  hasActiveFilters,
  onResetFilters,
  onOpenUpload,
  onLoadDemo,
  onOpenExport
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('date');
  const [sortDirection, setSortDirection] = useState('desc'); // 'asc' | 'desc'
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(15);
  const [selectedRow, setSelectedRow] = useState(null);

  // Search filtering
  const searchedData = useMemo(() => {
    if (!searchTerm.trim()) return data;
    const q = searchTerm.toLowerCase();
    return data.filter(d =>
      String(d.orderId || '').toLowerCase().includes(q) ||
      String(d.customer || '').toLowerCase().includes(q) ||
      String(d.product || '').toLowerCase().includes(q) ||
      String(d.category || '').toLowerCase().includes(q) ||
      String(d.region || '').toLowerCase().includes(q) ||
      String(d.salesperson || '').toLowerCase().includes(q) ||
      String(d.paymentMethod || '').toLowerCase().includes(q)
    );
  }, [data, searchTerm]);

  // Sorting
  const sortedData = useMemo(() => {
    return [...searchedData].sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (sortField === 'date') {
        aVal = new Date(a.date).getTime();
        bVal = new Date(b.date).getTime();
      }

      if (typeof aVal === 'string') {
        return sortDirection === 'asc'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }

      aVal = Number(aVal) || 0;
      bVal = Number(bVal) || 0;
      return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
    });
  }, [searchedData, sortField, sortDirection]);

  // Pagination calculations
  const totalPages = Math.max(1, Math.ceil(sortedData.length / rowsPerPage));
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return sortedData.slice(start, start + rowsPerPage);
  }, [sortedData, currentPage, rowsPerPage]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
    setCurrentPage(1);
  };

  const exportCurrentTableToCSV = () => {
    const ws = XLSX.utils.json_to_sheet(sortedData.map(d => ({
      'Order ID': d.orderId,
      'Date': d.date,
      'Customer': d.customer,
      'Segment': d.customerSegment,
      'Product': d.product,
      'Category': d.category,
      'Region': d.region,
      'Salesperson': d.salesperson,
      'Quantity': d.quantity,
      'Unit Price': d.unitPrice,
      'Discount': d.discount,
      'Revenue': d.revenue,
      'Profit': d.profit,
      'Profit Margin': d.profitMargin,
      'Payment Method': d.paymentMethod,
      'Status': d.status
    })));
    const csvStr = XLSX.utils.sheet_to_csv(ws);
    const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Data_Explorer_Export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!data || data.length === 0) {
    return (
      <EmptyState
        isFiltered={hasActiveFilters}
        onResetFilters={onResetFilters}
        onOpenUpload={onOpenUpload}
        onLoadDemo={onLoadDemo}
      />
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Controls Bar */}
      <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Raw Sales & Transactions Data Explorer
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Showing {sortedData.length} records • Click any transaction to inspect all fields
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search orders, customers, items..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-9 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-850 dark:text-slate-100"
              />
            </div>

            {/* Quick Export Button */}
            <button
              onClick={exportCurrentTableToCSV}
              className="inline-flex items-center space-x-1.5 h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-850 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>

            {/* Rows Per Page */}
            <select
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 shadow-sm focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-850 dark:text-slate-300 cursor-pointer"
            >
              <option value={10}>10 / page</option>
              <option value={15}>15 / page</option>
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
              <option value={100}>100 / page</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white/80 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 font-bold text-slate-600 dark:border-slate-800 dark:bg-slate-850 dark:text-slate-300 select-none">
              <tr>
                {[
                  { field: 'orderId', label: 'Order ID' },
                  { field: 'date', label: 'Date' },
                  { field: 'customer', label: 'Customer' },
                  { field: 'product', label: 'Product' },
                  { field: 'category', label: 'Category' },
                  { field: 'region', label: 'Region' },
                  { field: 'salesperson', label: 'Sales Rep' },
                  { field: 'quantity', label: 'Qty' },
                  { field: 'unitPrice', label: 'Unit Price' },
                  { field: 'revenue', label: 'Revenue' },
                  { field: 'profit', label: 'Profit' },
                  { field: 'status', label: 'Status' }
                ].map((col) => {
                  const isSorted = sortField === col.field;
                  return (
                    <th
                      key={col.field}
                      onClick={() => handleSort(col.field)}
                      className="cursor-pointer px-4 py-3.5 transition hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <div className="flex items-center space-x-1">
                        <span>{col.label}</span>
                        {isSorted ? (
                          sortDirection === 'asc' ? (
                            <ArrowUp className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                          ) : (
                            <ArrowDown className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 text-slate-300 dark:text-slate-600" />
                        )}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {paginatedData.map((row, idx) => (
                <tr
                  key={`${row.orderId}-${idx}`}
                  onClick={() => setSelectedRow(row)}
                  className="cursor-pointer transition hover:bg-indigo-50/50 dark:hover:bg-slate-800/60"
                >
                  <td className="px-4 py-3 font-mono font-bold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">
                    {row.orderId}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">{row.date}</td>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-white max-w-[140px] truncate">
                    {row.customer}
                  </td>
                  <td className="px-4 py-3 font-semibold max-w-[160px] truncate" title={row.product}>
                    {row.product}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {row.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">{row.region}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{row.salesperson}</td>
                  <td className="px-4 py-3 font-semibold">{formatNumber(row.quantity)}</td>
                  <td className="px-4 py-3">{formatCurrency(row.unitPrice, currency)}</td>
                  <td className="px-4 py-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                    {formatCurrency(row.revenue, currency)}
                  </td>
                  <td className="px-4 py-3 font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                    {formatCurrency(row.profit, currency)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                      {row.status || 'Completed'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 bg-slate-50/50 px-6 py-3.5 dark:border-slate-800 dark:bg-slate-850">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Showing <span className="font-semibold text-slate-800 dark:text-slate-200">{(currentPage - 1) * rowsPerPage + 1}</span> to{' '}
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {Math.min(currentPage * rowsPerPage, sortedData.length)}
            </span>{' '}
            of <span className="font-semibold text-slate-800 dark:text-slate-200">{sortedData.length}</span> entries
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="flex h-8 items-center space-x-1 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>

            <span className="px-2 text-xs font-bold text-slate-700 dark:text-slate-300">
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="flex h-8 items-center space-x-1 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Row Detail Inspection Modal */}
      {selectedRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Transaction Details
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-mono">
                  {selectedRow.orderId}
                </h3>
              </div>
              <button
                onClick={() => setSelectedRow(null)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-850">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Gross Revenue</span>
                  <p className="text-lg font-extrabold text-indigo-600 dark:text-indigo-400">
                    {formatCurrency(selectedRow.revenue, currency)}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-850">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Gross Profit</span>
                  <p className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(selectedRow.profit, currency)}
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Order Date:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{selectedRow.date}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Customer Name:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{selectedRow.customer}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Customer Segment:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{selectedRow.customerSegment}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Product Name:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{selectedRow.product}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Category:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{selectedRow.category}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Sales Region & Country:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{selectedRow.region} {selectedRow.country ? `(${selectedRow.country})` : ''}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Sales Representative:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{selectedRow.salesperson}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Quantity × Unit Price:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{selectedRow.quantity} × {formatCurrency(selectedRow.unitPrice, currency)}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Discount Applied:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{formatPercent(selectedRow.discount * 100, 0)}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Payment Channel:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{selectedRow.paymentMethod}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-500">Fulfillment Status:</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">{selectedRow.status || 'Completed'}</span>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 bg-slate-50/50 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/50 flex justify-end">
              <button
                onClick={() => setSelectedRow(null)}
                className="rounded-xl bg-slate-200 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
