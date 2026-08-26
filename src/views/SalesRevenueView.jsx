import React, { useState } from 'react';
import {
  TrendingUp,
  Calendar,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  Activity,
  BarChart2,
  PieChart as PieIcon
} from 'lucide-react';
import {
  ComposedChart,
  Area,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { formatCurrency, formatNumber, formatPercent } from '../utils/dataProcessor';
import { EmptyState } from '../components/EmptyState';

export function SalesRevenueView({
  data = [],
  timeSeries = [],
  timeGranularity = 'month',
  setTimeGranularity,
  currency = 'USD',
  hasActiveFilters,
  onResetFilters,
  onOpenUpload,
  onLoadDemo
}) {
  const [chartMode, setChartMode] = useState('combined'); // 'combined', 'cumulative', 'growth', 'aov'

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

  // Find peak and lowest periods
  const sortedByRev = [...timeSeries].sort((a, b) => b.revenue - a.revenue);
  const peakPeriod = sortedByRev[0] || { label: 'N/A', revenue: 0, orders: 0 };
  const lowestPeriod = sortedByRev[sortedByRev.length - 1] || { label: 'N/A', revenue: 0 };
  const avgPeriodRevenue = timeSeries.length > 0
    ? timeSeries.reduce((acc, curr) => acc + curr.revenue, 0) / timeSeries.length
    : 0;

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
                {entry.name.toLowerCase().includes('revenue') ||
                entry.name.toLowerCase().includes('sales') ||
                entry.name.toLowerCase().includes('profit') ||
                entry.name.toLowerCase().includes('aov')
                  ? formatCurrency(entry.value, currency)
                  : entry.name.toLowerCase().includes('growth') || entry.name.toLowerCase().includes('rate')
                  ? `${Number(entry.value).toFixed(1)}%`
                  : formatNumber(entry.value)}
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
      {/* Top Stat Ribbon */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4.5 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Peak {timeGranularity}
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
          <h4 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
            {formatCurrency(peakPeriod.revenue, currency)}
          </h4>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {peakPeriod.label} • {formatNumber(peakPeriod.orders)} orders
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4.5 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Lowest {timeGranularity}
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <ArrowDownRight className="h-4 w-4" />
            </span>
          </div>
          <h4 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
            {formatCurrency(lowestPeriod.revenue, currency)}
          </h4>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {lowestPeriod.label}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4.5 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Average / {timeGranularity}
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Activity className="h-4 w-4" />
            </span>
          </div>
          <h4 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
            {formatCurrency(avgPeriodRevenue, currency)}
          </h4>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Across {timeSeries.length} active time intervals
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4.5 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Annualized Run Rate
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400">
              <DollarSign className="h-4 w-4" />
            </span>
          </div>
          <h4 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
            {formatCurrency(avgPeriodRevenue * (timeGranularity === 'month' ? 12 : timeGranularity === 'quarter' ? 4 : 52), currency)}
          </h4>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Estimated forward baseline
          </p>
        </div>
      </div>

      {/* Main Interactive Time Series Chart Container */}
      <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
        {/* Controls Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Time-Series Sales & Revenue Dynamics
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Analyze historical performance, growth momentum, and order value trends
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* View Mode Selector */}
            <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              {[
                { id: 'combined', label: 'Revenue & Profit' },
                { id: 'cumulative', label: 'Cumulative Curve' },
                { id: 'growth', label: 'MoM Growth %' },
                { id: 'aov', label: 'AOV Trend' }
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setChartMode(m.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                    chartMode === m.id
                      ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-400'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Granularity Selector */}
            <div className="relative">
              <select
                value={timeGranularity}
                onChange={(e) => setTimeGranularity(e.target.value)}
                className="h-8 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 shadow-sm focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 cursor-pointer"
              >
                <option value="day">Daily</option>
                <option value="week">Weekly</option>
                <option value="month">Monthly</option>
                <option value="quarter">Quarterly</option>
                <option value="year">Yearly</option>
              </select>
            </div>
          </div>
        </div>

        {/* Chart Canvas */}
        <div className="mt-4 h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {chartMode === 'cumulative' ? (
              <AreaChart data={timeSeries} margin={{ top: 15, right: 15, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="cumulGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.2)" vertical={false} />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => formatCurrency(val, currency, 0)}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="cumulativeRevenue"
                  name="Cumulative Revenue"
                  stroke="#8b5cf6"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#cumulGradient)"
                />
              </AreaChart>
            ) : chartMode === 'growth' ? (
              <ComposedChart data={timeSeries} margin={{ top: 15, right: 15, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.2)" vertical={false} />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => `${val}%`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="growth" name="Growth Rate %" fill="#06b6d4" radius={[6, 6, 0, 0]} />
                <Line type="monotone" dataKey="growth" name="Trend" stroke="#4f46e5" strokeWidth={2} dot={{ r: 4 }} />
              </ComposedChart>
            ) : chartMode === 'aov' ? (
              <ComposedChart data={timeSeries} margin={{ top: 15, right: 15, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.2)" vertical={false} />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => formatCurrency(val, currency, 0)}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="orders" name="Order Volume" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                <Line type="monotone" dataKey="aov" name="Avg Order Value" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4 }} />
              </ComposedChart>
            ) : (
              <ComposedChart data={timeSeries} margin={{ top: 15, right: 15, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.2)" vertical={false} />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => formatCurrency(val, currency, 0)}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="revenue" name="Gross Revenue" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                <Bar dataKey="profit" name="Gross Profit" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Line type="monotone" dataKey="revenue" name="Revenue Line" stroke="#6366f1" strokeWidth={2} dot={false} />
              </ComposedChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Periodic Breakdown Summary Table */}
      <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
          Periodic Performance Ledger ({timeGranularity})
        </h3>
        <div className="overflow-x-auto">
          <table className="min-w-full text-xs text-left">
            <thead className="border-b border-slate-200 bg-slate-50 font-bold text-slate-600 dark:border-slate-800 dark:bg-slate-850 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3">Time Period</th>
                <th className="px-4 py-3">Gross Revenue</th>
                <th className="px-4 py-3">Gross Profit</th>
                <th className="px-4 py-3">Profit Margin</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Units Sold</th>
                <th className="px-4 py-3">AOV</th>
                <th className="px-4 py-3">Period Growth</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {timeSeries.map((item) => {
                const margin = item.revenue > 0 ? (item.profit / item.revenue) * 100 : 0;
                const isPosGrowth = (item.growth || 0) >= 0;
                return (
                  <tr key={item.key} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-2.5 font-bold text-slate-900 dark:text-white">
                      {item.label}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-indigo-600 dark:text-indigo-400">
                      {formatCurrency(item.revenue, currency)}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(item.profit, currency)}
                    </td>
                    <td className="px-4 py-2.5 font-medium">
                      {margin.toFixed(1)}%
                    </td>
                    <td className="px-4 py-2.5 font-medium">{formatNumber(item.orders)}</td>
                    <td className="px-4 py-2.5 font-medium">{formatNumber(item.quantity)}</td>
                    <td className="px-4 py-2.5 font-medium">{formatCurrency(item.aov, currency)}</td>
                    <td className="px-4 py-2.5 font-bold">
                      <span
                        className={`inline-flex items-center px-1.5 py-0.5 rounded text-[11px] ${
                          isPosGrowth
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400'
                        }`}
                      >
                        {formatPercent(item.growth)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
