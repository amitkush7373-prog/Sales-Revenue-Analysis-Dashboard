import React, { useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import confetti from 'canvas-confetti';
import {
  Download,
  FileText,
  FileSpreadsheet,
  X,
  CheckCircle2,
  Sparkles,
  Printer
} from 'lucide-react';
import { formatCurrency, formatNumber, formatPercent } from '../utils/dataProcessor';

export function ReportExportModal({
  isOpen,
  onClose,
  data = [],
  kpis = {},
  categories = [],
  regions = [],
  products = [],
  insights = {},
  currency = 'USD',
  dataInfo = {}
}) {
  const [downloading, setDownloading] = useState(false);
  const [lastExportType, setLastExportType] = useState(null);

  if (!isOpen) return null;

  const triggerCelebration = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  // 1. Generate Executive PDF Report
  const exportPDF = () => {
    setDownloading(true);
    try {
      const doc = new jsPDF('p', 'pt', 'a4');
      const pageWidth = doc.internal.pageSize.getWidth();

      // Header Banner
      doc.setFillColor(30, 41, 59); // slate-800
      doc.rect(0, 0, pageWidth, 80, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(255, 255, 255);
      doc.text('Sales & Revenue Executive Briefing', 40, 42);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(203, 213, 225);
      doc.text(
        `Generated: ${new Date().toLocaleDateString()} | Dataset: ${dataInfo.name || 'Sales Analytics'} (${data.length} Transactions)`,
        40,
        62
      );

      // Section 1: Executive KPI Summary
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(15, 23, 42);
      doc.text('1. Key Performance Indicators', 40, 115);

      const kpiRows = [
        ['Total Gross Revenue', formatCurrency(kpis.totalRevenue, currency), 'Average Order Value (AOV)', formatCurrency(kpis.averageOrderValue, currency)],
        ['Total Orders Completed', formatNumber(kpis.totalOrders), 'Total Quantity Sold', formatNumber(kpis.totalQuantity)],
        ['Estimated Gross Profit', formatCurrency(kpis.totalProfit, currency), 'Average Profit Margin', `${kpis.averageMargin?.toFixed(1)}%`],
        ['Top Performing Product', kpis.topProduct?.name || 'N/A', 'Period Growth Rate', formatPercent(kpis.growthRate)]
      ];

      autoTable(doc, {
        startY: 125,
        head: [['Metric', 'Value', 'Metric', 'Value']],
        body: kpiRows,
        theme: 'grid',
        headStyles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: 'bold' },
        styles: { fontSize: 9, cellPadding: 5 }
      });

      // Section 2: Category Breakdown
      let currentY = doc.lastAutoTable.finalY + 25;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(15, 23, 42);
      doc.text('2. Category Revenue Contribution', 40, currentY);

      const catRows = categories.map(c => [
        c.category,
        formatCurrency(c.revenue, currency),
        `${c.percentage.toFixed(1)}%`,
        formatNumber(c.orders),
        `${c.margin.toFixed(1)}%`
      ]);

      autoTable(doc, {
        startY: currentY + 10,
        head: [['Category', 'Revenue', 'Share %', 'Orders', 'Profit Margin']],
        body: catRows,
        theme: 'striped',
        headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold' },
        styles: { fontSize: 8.5, cellPadding: 4 }
      });

      // Section 3: Regional Distribution
      currentY = doc.lastAutoTable.finalY + 25;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(15, 23, 42);
      doc.text('3. Regional Performance', 40, currentY);

      const regRows = regions.map(r => [
        r.region,
        formatCurrency(r.revenue, currency),
        `${r.percentage.toFixed(1)}%`,
        formatNumber(r.orders),
        r.topProduct
      ]);

      autoTable(doc, {
        startY: currentY + 10,
        head: [['Region', 'Revenue', 'Share %', 'Orders', 'Top Product']],
        body: regRows,
        theme: 'striped',
        headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold' },
        styles: { fontSize: 8.5, cellPadding: 4 }
      });

      // Section 4: Top 10 Products (Page 2 if needed)
      if (currentY > 600) {
        doc.addPage();
        currentY = 40;
      } else {
        currentY = doc.lastAutoTable.finalY + 25;
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(15, 23, 42);
      doc.text('4. Top 10 Product Leaderboard', 40, currentY);

      const prodRows = products.slice(0, 10).map(p => [
        `#${p.rank}`,
        p.product,
        p.category,
        formatCurrency(p.revenue, currency),
        formatNumber(p.quantity),
        `${p.cumulativeShare}%`
      ]);

      autoTable(doc, {
        startY: currentY + 10,
        head: [['Rank', 'Product Name', 'Category', 'Revenue', 'Units Sold', 'Pareto Cumul. %']],
        body: prodRows,
        theme: 'striped',
        headStyles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: 'bold' },
        styles: { fontSize: 8.5, cellPadding: 4 }
      });

      doc.save(`Sales_Revenue_Executive_Report_${new Date().toISOString().split('T')[0]}.pdf`);
      setLastExportType('PDF');
      triggerCelebration();
    } catch (err) {
      console.error('PDF export error:', err);
    } finally {
      setDownloading(false);
    }
  };

  // 2. Export Multi-Sheet Excel Workbook
  const exportExcel = () => {
    setDownloading(true);
    try {
      const wb = XLSX.utils.book_new();

      // Sheet 1: Executive Summary
      const summaryData = [
        ['SALES & REVENUE ANALYSIS DASHBOARD — EXECUTIVE SUMMARY'],
        ['Generated Date', new Date().toLocaleDateString()],
        ['Dataset', dataInfo.name || 'Sales Analytics'],
        ['Total Transactions', data.length],
        [],
        ['KEY PERFORMANCE INDICATORS'],
        ['Total Revenue', kpis.totalRevenue],
        ['Total Orders', kpis.totalOrders],
        ['Total Quantity Sold', kpis.totalQuantity],
        ['Average Order Value', kpis.averageOrderValue],
        ['Total Profit', kpis.totalProfit],
        ['Average Margin %', kpis.averageMargin],
        ['Top Product', kpis.topProduct?.name || 'N/A'],
        ['Growth Rate %', kpis.growthRate],
        [],
        ['CATEGORY BREAKDOWN'],
        ['Category', 'Revenue', 'Orders', 'Quantity', 'Margin %'],
        ...categories.map(c => [c.category, c.revenue, c.orders, c.quantity, c.margin]),
        [],
        ['REGIONAL BREAKDOWN'],
        ['Region', 'Revenue', 'Orders', 'Quantity', 'Top Product'],
        ...regions.map(r => [r.region, r.revenue, r.orders, r.quantity, r.topProduct])
      ];

      const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, wsSummary, 'Executive Summary');

      // Sheet 2: Raw Transactions Data
      const transactionsData = data.map(d => ({
        'Order ID': d.orderId,
        'Order Date': d.date,
        'Customer': d.customer,
        'Customer Segment': d.customerSegment,
        'Region': d.region,
        'Country': d.country,
        'Salesperson': d.salesperson,
        'Category': d.category,
        'Product': d.product,
        'Quantity': d.quantity,
        'Unit Price': d.unitPrice,
        'Discount': d.discount,
        'Revenue': d.revenue,
        'Cost': d.cost,
        'Profit': d.profit,
        'Profit Margin %': d.profitMargin,
        'Payment Method': d.paymentMethod,
        'Status': d.status
      }));

      const wsData = XLSX.utils.json_to_sheet(transactionsData);
      XLSX.utils.book_append_sheet(wb, wsData, 'Transactions');

      XLSX.writeFile(wb, `Sales_Revenue_Data_${new Date().toISOString().split('T')[0]}.xlsx`);
      setLastExportType('Excel');
      triggerCelebration();
    } catch (err) {
      console.error('Excel export error:', err);
    } finally {
      setDownloading(false);
    }
  };

  // 3. Export CSV of current dataset
  const exportCSV = () => {
    setDownloading(true);
    try {
      const exportRows = data.map(d => ({
        orderId: d.orderId,
        date: d.date,
        customer: d.customer,
        segment: d.customerSegment,
        region: d.region,
        salesperson: d.salesperson,
        category: d.category,
        product: d.product,
        quantity: d.quantity,
        unitPrice: d.unitPrice,
        revenue: d.revenue,
        profit: d.profit,
        paymentMethod: d.paymentMethod,
        status: d.status
      }));

      const ws = XLSX.utils.json_to_sheet(exportRows);
      const csvOutput = XLSX.utils.sheet_to_csv(ws);
      const blob = new Blob([csvOutput], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Sales_Data_Filtered_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setLastExportType('CSV');
      triggerCelebration();
    } catch (err) {
      console.error('CSV export error:', err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <Download className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Export Reports & Analytics
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Download formatted business deliverables
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4">
          {lastExportType && (
            <div className="flex items-center space-x-2 rounded-2xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>{lastExportType} export generated and downloaded successfully!</span>
            </div>
          )}

          {/* Option 1: Executive PDF Briefing */}
          <button
            type="button"
            onClick={exportPDF}
            disabled={downloading}
            className="group flex w-full items-start space-x-4 rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-indigo-500 hover:shadow-lg hover:shadow-indigo-500/10 dark:border-slate-800 dark:bg-slate-850 dark:hover:border-indigo-500 cursor-pointer"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 group-hover:scale-105 transition">
              <FileText className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Executive PDF Report
                </h3>
                <span className="rounded-md bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
                  Ready to Print
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Formal multi-page executive summary with KPI tables, category shares, regional matrices, and top 10 products.
              </p>
            </div>
          </button>

          {/* Option 2: Multi-Sheet Excel Workbook */}
          <button
            type="button"
            onClick={exportExcel}
            disabled={downloading}
            className="group flex w-full items-start space-x-4 rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-emerald-500 hover:shadow-lg hover:shadow-emerald-500/10 dark:border-slate-800 dark:bg-slate-850 dark:hover:border-emerald-500 cursor-pointer"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 group-hover:scale-105 transition">
              <FileSpreadsheet className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Excel Workbook (.xlsx)
                </h3>
                <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                  2 Sheets
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Formatted workbook containing Summary Tab (KPIs & Segment Rollups) + Full Transactions Tab ({data.length} rows).
              </p>
            </div>
          </button>

          {/* Option 3: Clean CSV */}
          <button
            type="button"
            onClick={exportCSV}
            disabled={downloading}
            className="group flex w-full items-start space-x-4 rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/10 dark:border-slate-800 dark:bg-slate-850 dark:hover:border-blue-500 cursor-pointer"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 group-hover:scale-105 transition">
              <Download className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Filtered CSV File
                </h3>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Raw comma-separated file reflecting all active filters and search constraints.
              </p>
            </div>
          </button>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-slate-100 bg-slate-50/50 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/50">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
