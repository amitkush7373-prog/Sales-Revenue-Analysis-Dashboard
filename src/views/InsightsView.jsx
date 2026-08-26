import React, { useState } from 'react';
import {
  BrainCircuit,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  Award,
  ShieldAlert,
  ArrowRight,
  Zap,
  Target
} from 'lucide-react';
import { formatCurrency, formatNumber, formatPercent } from '../utils/dataProcessor';
import { EmptyState } from '../components/EmptyState';

export function InsightsView({
  data = [],
  insights = {},
  kpis = {},
  currency = 'USD',
  hasActiveFilters,
  onResetFilters,
  onOpenUpload,
  onLoadDemo
}) {
  const [selectedCategory, setSelectedCategory] = useState('all'); // 'all', 'highlights', 'drivers', 'trends', 'risks', 'recommendations'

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

  const {
    highlights = [],
    drivers = [],
    trends = [],
    risks = [],
    recommendations = [],
    healthScore = 80,
    healthGrade = 'A',
    healthSummary = ''
  } = insights;

  const totalInsightsCount =
    highlights.length + drivers.length + trends.length + risks.length + recommendations.length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Commercial Health Score & Executive Summary Hero */}
      <div className="relative overflow-hidden rounded-3xl border border-indigo-200/80 bg-gradient-to-r from-indigo-900 via-slate-900 to-indigo-950 p-6 sm:p-8 text-white shadow-xl">
        <div className="absolute right-0 top-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center space-x-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/30 text-indigo-300 backdrop-blur-md">
                <BrainCircuit className="h-4 w-4" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                Algorithmic Business Intelligence Engine
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              Executive Performance & Diagnostics Report
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {healthSummary}
            </p>
          </div>

          <div className="flex items-center space-x-4 shrink-0 rounded-2xl bg-white/10 p-4 backdrop-blur-xl border border-white/10">
            <div className="text-right">
              <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-200">
                Health Score
              </p>
              <p className="text-3xl font-black text-white">{healthScore}/100</p>
              <p className="text-[11px] text-emerald-400 font-semibold">Calculated Index</p>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-400 text-2xl font-black text-white shadow-lg">
              {healthGrade}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Insight Category Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
          {[
            { id: 'all', label: `All Insights (${totalInsightsCount})`, icon: Sparkles },
            { id: 'drivers', label: `Key Drivers (${drivers.length})`, icon: Target },
            { id: 'trends', label: `Sales Velocity (${trends.length})`, icon: TrendingUp },
            { id: 'risks', label: `Risk Warnings (${risks.length})`, icon: ShieldAlert },
            { id: 'recommendations', label: `Action Items (${recommendations.length})`, icon: Lightbulb }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedCategory(tab.id)}
                className={`flex items-center space-x-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Categorized Insight Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Key Drivers */}
        {(selectedCategory === 'all' || selectedCategory === 'drivers') &&
          drivers.map((item) => (
            <div
              key={item.id}
              className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                    <Target className="h-3 w-3" />
                    {item.category || 'Revenue Driver'}
                  </span>
                  <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                    {item.metric}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h4>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </div>

              {item.action && (
                <div className="mt-4 rounded-2xl bg-indigo-50/70 p-3 text-xs dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50">
                  <div className="flex items-start space-x-2 text-indigo-950 dark:text-indigo-200">
                    <Zap className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400 mt-0.5" />
                    <p className="font-semibold">{item.action}</p>
                  </div>
                </div>
              )}
            </div>
          ))}

        {/* Trends & Sales Velocity */}
        {(selectedCategory === 'all' || selectedCategory === 'trends') &&
          trends.map((item) => (
            <div
              key={item.id}
              className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    <TrendingUp className="h-3 w-3" />
                    {item.category || 'Sales Trend'}
                  </span>
                  <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                    {item.metric}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h4>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </div>

              {item.action && (
                <div className="mt-4 rounded-2xl bg-emerald-50/70 p-3 text-xs dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/50">
                  <div className="flex items-start space-x-2 text-emerald-950 dark:text-emerald-200">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                    <p className="font-semibold">{item.action}</p>
                  </div>
                </div>
              )}
            </div>
          ))}

        {/* Risks & Anomaly Alerts */}
        {(selectedCategory === 'all' || selectedCategory === 'risks') &&
          risks.map((item) => (
            <div
              key={item.id}
              className="rounded-3xl border border-rose-200/80 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-rose-900/50 dark:bg-slate-900 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-400">
                    <ShieldAlert className="h-3 w-3" />
                    {item.category || 'Risk Alert'}
                  </span>
                  <span className="text-xs font-extrabold text-rose-600 dark:text-rose-400">
                    {item.metric}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h4>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </div>

              {item.action && (
                <div className="mt-4 rounded-2xl bg-rose-50/70 p-3 text-xs dark:bg-rose-950/40 border border-rose-100 dark:border-rose-900/50">
                  <div className="flex items-start space-x-2 text-rose-950 dark:text-rose-200">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
                    <p className="font-semibold">{item.action}</p>
                  </div>
                </div>
              )}
            </div>
          ))}

        {/* Strategic Recommendations */}
        {(selectedCategory === 'all' || selectedCategory === 'recommendations') &&
          recommendations.map((item) => (
            <div
              key={item.id}
              className="rounded-3xl border border-amber-200/80 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-amber-900/50 dark:bg-slate-900 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                    <Lightbulb className="h-3 w-3" />
                    {item.category || 'Growth Opportunity'}
                  </span>
                  <span className="text-xs font-extrabold text-amber-600 dark:text-amber-400">
                    {item.metric}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h4>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </div>

              {item.action && (
                <div className="mt-4 rounded-2xl bg-amber-50/70 p-3 text-xs dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900/50">
                  <div className="flex items-start space-x-2 text-amber-950 dark:text-amber-200">
                    <Zap className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
                    <p className="font-semibold">{item.action}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
      </div>
    </div>
  );
}
