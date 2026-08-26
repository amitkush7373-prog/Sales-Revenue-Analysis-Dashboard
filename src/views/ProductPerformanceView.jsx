import React, { useState } from 'react';
import {
  Package,
  Trophy,
  ArrowUpDown,
  TrendingUp,
  Percent,
  Search,
  Filter,
  DollarSign,
  Boxes,
  PieChart as PieIcon
} from 'lucide-react';
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { formatCurrency, formatNumber, formatPercent } from '../utils/dataProcessor';
import { EmptyState } from '../components/EmptyState';

export function ProductPerformanceView({
  data = [],
  products = [],
  productSortBy = 'revenue',
  setProductSortBy,
  currency = 'USD',
  hasActiveFilters,
  onResetFilters,
  onOpenUpload,
  onLoadDemo
}) {
  const [productSearch, setProductSearch] = useState('');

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

  const filteredProducts = products.filter(p =>
    p.product.toLowerCase().includes(productSearch.toLowerCase()) ||
    p.category.toLowerCase().includes(productSearch.toLowerCase())
  );

  const top10ForChart = products.slice(0, 10);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-2xl border border-slate-200 bg-white/95 p-3.5 shadow-xl backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
          <p className="text-xs font-bold text-slate-900 dark:text-white mb-2">{label}</p>
          {payload.map((entry, index) => (
            <div key={`item-${index}`} className="flex items-center justify-between space-x-4 text-xs">
              <span className="flex items-center space-x-1.5" style={{ color: entry.color }}>
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
                <span>{entry.name}:</span>
              </span>
              <span className="font-bold text-slate-800 dark:text-slate-100">
                {entry.name.toLowerCase().includes('revenue')
                  ? formatCurrency(entry.value, currency)
                  : `${entry.value}%`}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Pareto 80/20 Distribution Chart */}
      <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Top Products & 80/20 Pareto Distribution
              </h3>
              <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                Pareto Analysis
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Bars represent product gross revenue; the purple line tracks cumulative percentage of total sales
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold text-slate-400">Sort by:</span>
            <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              {[
                { id: 'revenue', label: 'Revenue' },
                { id: 'quantity', label: 'Quantity' },
                { id: 'profit', label: 'Profit' },
                { id: 'orders', label: 'Orders' }
              ].map((s) => (
                <button
                  key={s.id}
                  onClick={() => setProductSortBy(s.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                    productSortBy === s.id
                      ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-400'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={top10ForChart} margin={{ top: 15, right: 20, left: -10, bottom: 35 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.15)" vertical={false} />
              <XAxis
                dataKey="product"
                stroke="#94a3b8"
                fontSize={10}
                angle={-20}
                textAnchor="end"
                interval={0}
                tickLine={false}
                tickFormatter={(val) => (val.length > 16 ? `${val.substring(0, 16)}...` : val)}
              />
              <YAxis
                yAxisId="left"
                stroke="#94a3b8"
                fontSize={10}
                tickLine={false}
                tickFormatter={(val) => formatCurrency(val, currency, 0)}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#8b5cf6"
                fontSize={10}
                tickLine={false}
                tickFormatter={(val) => `${val}%`}
                domain={[0, 100]}
              />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine yAxisId="right" y={80} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: '80% Threshold', fill: '#f59e0b', fontSize: 10, position: 'top' }} />
              <Bar yAxisId="left" dataKey="revenue" name="Product Revenue" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              <Line yAxisId="right" type="monotone" dataKey="cumulativeShare" name="Cumulative Share %" stroke="#8b5cf6" strokeWidth={2.5} dot={{ r: 4 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Comprehensive Product Ledger Grid */}
      <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Product Performance Matrix
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Complete catalog analytics with pricing, volume, margins, and contribution shares
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search product or category..."
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              className="h-9 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-xs text-left">
            <thead className="border-b border-slate-200 bg-slate-50 font-bold text-slate-600 dark:border-slate-800 dark:bg-slate-850 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Product Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Gross Revenue</th>
                <th className="px-4 py-3">Units Sold</th>
                <th className="px-4 py-3">Avg Selling Price</th>
                <th className="px-4 py-3">Total Profit</th>
                <th className="px-4 py-3">Profit Margin</th>
                <th className="px-4 py-3">Share %</th>
                <th className="px-4 py-3">Pareto Cumul.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filteredProducts.map((p) => (
                <tr key={p.product} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition">
                  <td className="px-4 py-2.5 font-extrabold text-slate-400">
                    #{p.rank}
                  </td>
                  <td className="px-4 py-2.5 font-bold text-slate-900 dark:text-white">
                    {p.product}
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {p.category}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 font-bold text-indigo-600 dark:text-indigo-400">
                    {formatCurrency(p.revenue, currency)}
                  </td>
                  <td className="px-4 py-2.5 font-semibold text-slate-800 dark:text-slate-200">
                    {formatNumber(p.quantity)}
                  </td>
                  <td className="px-4 py-2.5 text-slate-600 dark:text-slate-400">
                    {formatCurrency(p.avgPrice, currency)}
                  </td>
                  <td className="px-4 py-2.5 font-semibold text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(p.profit, currency)}
                  </td>
                  <td className="px-4 py-2.5 font-bold">
                    <span className={`inline-block px-1.5 py-0.5 rounded text-[11px] ${
                      p.margin >= 40
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}>
                      {p.margin.toFixed(1)}%
                    </span>
                  </td>
                  <td className="px-4 py-2.5 font-medium text-slate-500">
                    {p.share.toFixed(1)}%
                  </td>
                  <td className="px-4 py-2.5 font-bold text-purple-600 dark:text-purple-400">
                    {p.cumulativeShare}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
