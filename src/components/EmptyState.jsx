import React from 'react';
import { UploadCloud, RotateCcw, FileSpreadsheet, Sparkles, FilterX } from 'lucide-react';

export function EmptyState({
  isFiltered = false,
  onResetFilters,
  onOpenUpload,
  onLoadDemo
}) {
  if (isFiltered) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-200/80 bg-white/80 p-12 text-center shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80 my-8">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 mb-4">
          <FilterX className="h-8 w-8" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          No records match active filters
        </h3>
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 max-w-md">
          None of the transactions in your dataset match the current combination of date, category, region, or search query.
        </p>
        <button
          onClick={onResetFilters}
          className="mt-5 inline-flex items-center space-x-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700 transition cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset All Filters</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-200/80 bg-white/80 p-12 text-center shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80 my-8">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-400 mb-5 shadow-lg shadow-indigo-500/10">
        <FileSpreadsheet className="h-10 w-10" />
      </div>
      <h3 className="text-xl font-bold text-slate-900 dark:text-white">
        Upload your sales dataset to start analyzing performance
      </h3>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-lg">
        Import your CSV or Excel workbook to generate real-time executive KPI metrics, interactive sales and revenue charts, category performance breakdowns, and automated business insights.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={onOpenUpload}
          className="inline-flex items-center space-x-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/25 hover:bg-indigo-700 active:scale-95 transition cursor-pointer"
        >
          <UploadCloud className="h-4 w-4" />
          <span>Upload CSV / Excel</span>
        </button>

        <button
          onClick={onLoadDemo}
          className="inline-flex items-center space-x-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-850 dark:text-slate-200 dark:hover:bg-slate-800 transition cursor-pointer"
        >
          <Sparkles className="h-4 w-4 text-indigo-500" />
          <span>Load Enterprise Demo Dataset</span>
        </button>
      </div>
    </div>
  );
}
