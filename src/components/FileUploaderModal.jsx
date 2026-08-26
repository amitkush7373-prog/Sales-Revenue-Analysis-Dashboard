import React, { useState, useRef } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import {
  UploadCloud,
  FileSpreadsheet,
  FileText,
  CheckCircle2,
  AlertCircle,
  X,
  Download,
  ArrowRight,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { generateSampleCSVTemplate } from '../data/sampleDatasets';
import { detectColumnMappings } from '../utils/dataProcessor';

export function FileUploaderModal({ isOpen, onClose, onDataLoaded }) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [parsedData, setParsedData] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState(null);
  const [columnMap, setColumnMap] = useState(null);

  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const resetState = () => {
    setFile(null);
    setParsedData(null);
    setParsing(false);
    setError(null);
    setColumnMap(null);
  };

  const handleDownloadTemplate = () => {
    const csvStr = generateSampleCSVTemplate();
    const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'sales_dataset_sample_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const processFile = (uploadedFile) => {
    if (!uploadedFile) return;

    const extension = uploadedFile.name.split('.').pop().toLowerCase();
    if (!['csv', 'xlsx', 'xls'].includes(extension)) {
      setError('Unsupported file format. Please upload a CSV (.csv) or Excel (.xlsx, .xls) file.');
      return;
    }

    setFile(uploadedFile);
    setError(null);
    setParsing(true);

    if (extension === 'csv') {
      Papa.parse(uploadedFile, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: (results) => {
          setParsing(false);
          if (results.errors && results.errors.length > 0 && (!results.data || results.data.length === 0)) {
            setError(`Error parsing CSV: ${results.errors[0].message}`);
            return;
          }
          if (!results.data || results.data.length === 0) {
            setError('The uploaded CSV file is empty.');
            return;
          }
          setParsedData(results.data);
          const detected = detectColumnMappings(results.data[0]);
          setColumnMap(detected);
        },
        error: (err) => {
          setParsing(false);
          setError(`Failed to read CSV: ${err.message}`);
        }
      });
    } else {
      // Excel reader
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

          setParsing(false);
          if (!jsonData || jsonData.length === 0) {
            setError('The uploaded Excel sheet contains no records.');
            return;
          }
          setParsedData(jsonData);
          const detected = detectColumnMappings(jsonData[0]);
          setColumnMap(detected);
        } catch (err) {
          setParsing(false);
          setError(`Excel parsing failed: ${err.message}`);
        }
      };
      reader.onerror = () => {
        setParsing(false);
        setError('Failed to read file.');
      };
      reader.readAsArrayBuffer(uploadedFile);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleApply = () => {
    if (!parsedData || parsedData.length === 0) return;
    onDataLoaded(parsedData, {
      name: file ? file.name : 'Uploaded Dataset',
      size: file ? file.size : 0
    });
    onClose();
    resetState();
  };

  const detectedCount = columnMap ? Object.keys(columnMap).length : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <UploadCloud className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Import Sales & Revenue Dataset
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Upload CSV or Excel spreadsheets (.xlsx, .xls)
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              onClose();
              resetState();
            }}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="max-h-[75vh] overflow-y-auto p-6 space-y-5">
          {/* Error Message */}
          {error && (
            <div className="flex items-center space-x-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {!parsedData ? (
            <>
              {/* Dropzone */}
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition cursor-pointer ${
                  dragActive
                    ? 'border-indigo-600 bg-indigo-50/50 dark:border-indigo-400 dark:bg-indigo-950/30'
                    : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50 dark:border-slate-700 dark:hover:border-indigo-500 dark:hover:bg-slate-850'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={(e) => processFile(e.target.files?.[0])}
                  className="hidden"
                />

                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-400">
                  <FileSpreadsheet className="h-7 w-7" />
                </div>

                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  Click or drag and drop sales data file here
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Supports CSV, XLSX, XLS with automatic column schema recognition
                </p>

                <div className="mt-4 flex items-center space-x-2 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-3 py-1.5 rounded-xl">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Auto-detects: Date, Product, Category, Region, Qty, Revenue, Salesperson</span>
                </div>
              </div>

              {/* Sample Template helper */}
              <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-850">
                <div className="flex items-center space-x-3">
                  <FileText className="h-5 w-5 text-slate-500" />
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Need a sample data format?
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Download our pre-structured CSV template to test your workflow.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="inline-flex items-center space-x-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-750 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download CSV</span>
                </button>
              </div>
            </>
          ) : (
            /* Parsed File Preview & Schema Confirmation */
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/30">
                <div className="flex items-center space-x-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-sm">
                      {file ? file.name : 'Dataset Parsed Successfully'}
                    </p>
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                      {parsedData.length} records ready to import • {detectedCount} mapped columns
                    </p>
                  </div>
                </div>

                <button
                  onClick={resetState}
                  className="inline-flex items-center space-x-1 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Change File</span>
                </button>
              </div>

              {/* Detected Column Badges */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Detected Column Mapping:
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {Object.entries(columnMap || {}).map(([key, colName]) => (
                    <div
                      key={key}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-850"
                    >
                      <span className="font-semibold text-slate-500 capitalize">{key}:</span>
                      <span className="font-mono text-[11px] font-bold text-indigo-600 dark:text-indigo-400 truncate max-w-[90px]">
                        {colName}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top 3 Rows Preview */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Data Sample (First 3 Rows):
                </p>
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900">
                  <table className="min-w-full text-[11px] text-slate-600 dark:text-slate-300">
                    <thead className="border-b border-slate-200 bg-slate-100 font-bold dark:border-slate-800 dark:bg-slate-800">
                      <tr>
                        {Object.keys(parsedData[0] || {}).slice(0, 6).map((col) => (
                          <th key={col} className="px-3 py-2 text-left">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60">
                      {parsedData.slice(0, 3).map((row, idx) => (
                        <tr key={idx}>
                          {Object.values(row).slice(0, 6).map((val, cellIdx) => (
                            <td key={cellIdx} className="px-3 py-1.5 truncate max-w-[120px]">
                              {String(val ?? '')}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 border-t border-slate-100 bg-slate-50/50 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/50">
          <button
            type="button"
            onClick={() => {
              onClose();
              resetState();
            }}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
          >
            Cancel
          </button>

          {parsedData && (
            <button
              type="button"
              onClick={handleApply}
              className="inline-flex items-center space-x-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/25 transition hover:bg-indigo-700 active:scale-95 cursor-pointer"
            >
              <span>Apply & Launch Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
