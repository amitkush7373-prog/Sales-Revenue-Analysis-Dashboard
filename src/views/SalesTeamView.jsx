import React from 'react';
import {
  Users,
  Trophy,
  Award,
  CreditCard,
  Building,
  DollarSign,
  PieChart as PieIcon
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { formatCurrency, formatNumber, formatPercent } from '../utils/dataProcessor';
import { EmptyState } from '../components/EmptyState';

const SEGMENT_COLORS = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'];

export function SalesTeamView({
  data = [],
  salesReps = [],
  customerSegments = [],
  currency = 'USD',
  hasActiveFilters,
  onResetFilters,
  onOpenUpload,
  onLoadDemo
}) {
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

  // Payment Methods Aggregation
  const paymentMap = {};
  let totalPaymentRev = 0;
  data.forEach(item => {
    const method = item.paymentMethod || 'Other';
    totalPaymentRev += (item.revenue || 0);
    paymentMap[method] = (paymentMap[method] || 0) + (item.revenue || 0);
  });
  const paymentMethods = Object.entries(paymentMap).map(([method, rev]) => ({
    method,
    revenue: rev,
    percentage: totalPaymentRev > 0 ? (rev / totalPaymentRev) * 100 : 0
  })).sort((a, b) => b.revenue - a.revenue);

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
                {formatCurrency(entry.value, currency)}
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
      {/* 1. Sales Rep Leaderboard Grid */}
      <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Sales Representative Performance Leaderboard
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ranked by gross closed sales revenue, deal counts, and gross margins
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          {salesReps.slice(0, 4).map((rep, idx) => (
            <div
              key={rep.salesperson}
              className={`relative overflow-hidden rounded-2xl border p-4 shadow-sm transition ${
                idx === 0
                  ? 'border-amber-400/80 bg-gradient-to-b from-amber-50/40 to-white dark:from-amber-950/20 dark:to-slate-900'
                  : 'border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-850'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-2">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-lg text-xs font-black ${
                      idx === 0
                        ? 'bg-amber-500 text-white'
                        : idx === 1
                        ? 'bg-slate-300 text-slate-800 dark:bg-slate-700 dark:text-white'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    #{idx + 1}
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[120px]">
                      {rep.salesperson}
                    </h4>
                    <p className="text-[10px] text-slate-400">{rep.region}</p>
                  </div>
                </div>

                {idx === 0 && <Award className="h-5 w-5 text-amber-500" />}
              </div>

              <div className="mt-3">
                <p className="text-lg font-extrabold text-indigo-600 dark:text-indigo-400">
                  {formatCurrency(rep.revenue, currency)}
                </p>
                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-2">
                  <span>{formatNumber(rep.orders)} deals</span>
                  <span>Avg: {formatCurrency(rep.aov, currency)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Full Team Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full text-xs text-left">
            <thead className="border-b border-slate-200 bg-slate-50 font-bold text-slate-600 dark:border-slate-800 dark:bg-slate-850 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Salesperson</th>
                <th className="px-4 py-3">Territory</th>
                <th className="px-4 py-3">Gross Revenue</th>
                <th className="px-4 py-3">Deals Closed</th>
                <th className="px-4 py-3">Units Sold</th>
                <th className="px-4 py-3">Average Deal Size</th>
                <th className="px-4 py-3">Gross Margin</th>
                <th className="px-4 py-3">Revenue Contribution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {salesReps.map((rep) => (
                <tr key={rep.salesperson} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition">
                  <td className="px-4 py-2.5 font-bold text-slate-400">#{rep.rank}</td>
                  <td className="px-4 py-2.5 font-bold text-slate-900 dark:text-white">
                    {rep.salesperson}
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {rep.region}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 font-bold text-indigo-600 dark:text-indigo-400">
                    {formatCurrency(rep.revenue, currency)}
                  </td>
                  <td className="px-4 py-2.5 font-semibold">{formatNumber(rep.orders)}</td>
                  <td className="px-4 py-2.5">{formatNumber(rep.quantity)}</td>
                  <td className="px-4 py-2.5">{formatCurrency(rep.aov, currency)}</td>
                  <td className="px-4 py-2.5 font-semibold text-emerald-600 dark:text-emerald-400">
                    {rep.margin.toFixed(1)}%
                  </td>
                  <td className="px-4 py-2.5 font-bold text-slate-700 dark:text-slate-300">
                    {rep.share.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Customer Segmentation & Payment Methods */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Customer Segment Distribution */}
        <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center space-x-2.5 mb-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <Building className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Customer Segment Breakdown
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Revenue and deal distribution across Enterprise, Mid-Market, and SMB
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {customerSegments.map((seg, idx) => (
              <div key={seg.segment} className="rounded-2xl border border-slate-100 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-850">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-900 dark:text-white">{seg.segment}</span>
                  <div className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400">
                    <span>{formatCurrency(seg.revenue, currency)}</span>
                    <span className="text-slate-400 font-normal">({seg.percentage.toFixed(1)}%)</span>
                  </div>
                </div>

                <div className="mt-2 h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(5, seg.percentage))}%` }}
                  />
                </div>

                <div className="mt-2 flex justify-between text-[11px] text-slate-400">
                  <span>{formatNumber(seg.orders)} transactions</span>
                  <span>AOV: {formatCurrency(seg.aov, currency)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Payment Methods Breakdown */}
        <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center space-x-2.5 mb-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <CreditCard className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Payment Channel Distribution
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Preferred settlement and billing modalities
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {paymentMethods.map((pm, idx) => (
              <div key={pm.method} className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-850">
                <div className="flex items-center space-x-3">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: SEGMENT_COLORS[idx % SEGMENT_COLORS.length] }}
                  />
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {pm.method}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {formatCurrency(pm.revenue, currency)}
                  </span>
                  <span className="ml-2 text-[11px] font-medium text-slate-400">
                    {pm.percentage.toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
