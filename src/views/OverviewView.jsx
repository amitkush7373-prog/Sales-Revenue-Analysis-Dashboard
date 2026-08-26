import React from 'react';
import {
  DollarSign,
  ShoppingBag,
  Receipt,
  PackageCheck,
  Trophy,
  TrendingUp,
  Percent,
  Sparkles,
  ArrowRight,
  ChevronRight,
  Layers,
  MapPin
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { KPICard } from '../components/KPICard';
import { EmptyState } from '../components/EmptyState';
import { formatCurrency, formatNumber, formatPercent } from '../utils/dataProcessor';

const CATEGORY_COLORS = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#64748b'];

export function OverviewView({
  data = [],
  kpis = {},
  timeSeries = [],
  categories = [],
  regions = [],
  products = [],
  insights = {},
  currency = 'USD',
  onSelectTab,
  onOpenUpload,
  onLoadDemo,
  onResetFilters,
  hasActiveFilters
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

  // Custom chart tooltip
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
                {entry.name.toLowerCase().includes('revenue') || entry.name.toLowerCase().includes('sales')
                  ? formatCurrency(entry.value, currency)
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
      {/* 1. Top KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KPICard
          title="Total Revenue"
          value={formatCurrency(kpis.totalRevenue, currency)}
          change={kpis.growthRate}
          changeLabel="period trend"
          icon={DollarSign}
          colorScheme="blue"
        />

        <KPICard
          title="Total Orders"
          value={formatNumber(kpis.totalOrders)}
          subtitle="Transactions recorded"
          icon={ShoppingBag}
          colorScheme="emerald"
        />

        <KPICard
          title="Avg Order Value"
          value={formatCurrency(kpis.averageOrderValue, currency)}
          subtitle="Revenue / Orders"
          icon={Receipt}
          colorScheme="purple"
        />

        <KPICard
          title="Units Sold"
          value={formatNumber(kpis.totalQuantity)}
          subtitle="Total volume shipped"
          icon={PackageCheck}
          colorScheme="cyan"
        />

        <KPICard
          title="Top Product"
          value={kpis.topProduct?.name ? kpis.topProduct.name.split(' ')[0] : 'N/A'}
          subtitle={formatCurrency(kpis.topProduct?.revenue, currency)}
          icon={Trophy}
          colorScheme="amber"
        />

        <KPICard
          title="Gross Margin"
          value={`${kpis.averageMargin.toFixed(1)}%`}
          subtitle={`Profit: ${formatCurrency(kpis.totalProfit, currency)}`}
          icon={Percent}
          colorScheme="rose"
        />
      </div>

      {/* 2. Main Visuals Row: Revenue Trend & Category Share */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Revenue Trend Line / Area Chart */}
        <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Revenue & Sales Performance Trend
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Monthly gross revenue trajectory and transaction velocity
              </p>
            </div>
            <button
              onClick={() => onSelectTab('trends')}
              className="inline-flex items-center space-x-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              <span>Detailed Time-Series</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeSeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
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
                  dataKey="revenue"
                  name="Gross Revenue"
                  stroke="#4f46e5"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#revenueGradient)"
                />
                <Area
                  type="monotone"
                  dataKey="profit"
                  name="Gross Profit"
                  stroke="#10b981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#profitGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Share Donut Chart */}
        <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Category Contribution
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Revenue share by product category
              </p>
            </div>
          </div>

          <div className="h-52 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categories}
                  dataKey="revenue"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {categories.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val) => [formatCurrency(val, currency), 'Revenue']}
                  contentStyle={{
                    borderRadius: '1rem',
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    border: 'none',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Inner Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xs text-slate-400 font-medium">Categories</span>
              <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                {categories.length}
              </span>
            </div>
          </div>

          {/* Category List */}
          <div className="mt-3 space-y-2 max-h-36 overflow-y-auto pr-1">
            {categories.map((cat, idx) => (
              <div key={cat.category} className="flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2 truncate pr-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: CATEGORY_COLORS[idx % CATEGORY_COLORS.length] }}
                  />
                  <span className="font-semibold text-slate-700 dark:text-slate-300 truncate">
                    {cat.category}
                  </span>
                </div>
                <div className="flex items-center space-x-2 shrink-0">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {formatCurrency(cat.revenue, currency)}
                  </span>
                  <span className="text-[11px] font-medium text-slate-400 w-10 text-right">
                    {cat.percentage.toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Secondary Row: Regional Performance, Top Products & AI Highlights */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Regional Performance Bar Chart */}
        <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Regional Market Share
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Revenue generated per sales territory
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regions} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.15)" horizontal={false} />
                <XAxis
                  type="number"
                  stroke="#94a3b8"
                  fontSize={10}
                  tickFormatter={(val) => formatCurrency(val, currency, 0)}
                />
                <YAxis dataKey="region" type="category" stroke="#94a3b8" fontSize={11} width={80} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="revenue" name="Revenue" fill="#4f46e5" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top 5 Products Leaderboard */}
        <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Top Products Leaderboard
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Highest revenue-generating catalog items
              </p>
            </div>
            <button
              onClick={() => onSelectTab('products')}
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>

          <div className="space-y-3">
            {products.slice(0, 5).map((prod, idx) => (
              <div
                key={prod.product}
                className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/50 p-2.5 transition hover:bg-slate-100/80 dark:border-slate-800 dark:bg-slate-850 dark:hover:bg-slate-800"
              >
                <div className="flex items-center space-x-3 truncate pr-2">
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold ${
                      idx === 0
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300'
                        : idx === 1
                        ? 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200'
                        : idx === 2
                        ? 'bg-amber-700/10 text-amber-900 dark:bg-amber-900/40 dark:text-amber-400'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    #{idx + 1}
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {prod.product}
                    </p>
                    <p className="text-[10px] text-slate-400">{prod.category} • {formatNumber(prod.quantity)} units</p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                    {formatCurrency(prod.revenue, currency)}
                  </p>
                  <p className="text-[10px] text-slate-400">{prod.share.toFixed(1)}% share</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Quick Insights Engine Box */}
        <div className="rounded-3xl border border-indigo-200/80 bg-gradient-to-b from-indigo-50/60 to-white/90 p-5 shadow-sm backdrop-blur-xl dark:border-indigo-900/50 dark:from-indigo-950/30 dark:to-slate-900/90 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
                  <Sparkles className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Executive Insights
                </h3>
              </div>
              <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                Grade {insights.healthGrade}
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 mb-3">
              {insights.healthSummary}
            </p>

            <div className="space-y-2.5">
              {insights.drivers.slice(0, 2).map((driver) => (
                <div
                  key={driver.id}
                  className="rounded-xl border border-indigo-100 bg-white/80 p-2.5 text-xs dark:border-indigo-900/40 dark:bg-slate-850/80"
                >
                  <p className="font-bold text-indigo-950 dark:text-indigo-200">
                    {driver.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {driver.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => onSelectTab('insights')}
            className="mt-4 flex items-center justify-between rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700 transition cursor-pointer"
          >
            <span>Explore All AI Business Insights</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
