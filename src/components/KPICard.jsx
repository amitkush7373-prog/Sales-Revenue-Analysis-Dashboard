import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export function KPICard({
  title,
  value,
  subtitle,
  change,
  changeLabel = 'vs baseline',
  icon: Icon,
  colorScheme = 'blue', // 'blue', 'emerald', 'purple', 'amber', 'rose', 'cyan'
  sparklineData = null
}) {
  const colorStyles = {
    blue: {
      bg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
      iconBg: 'bg-blue-600 dark:bg-blue-500 text-white',
      accent: 'border-l-blue-500',
      glow: 'hover:shadow-blue-500/10'
    },
    emerald: {
      bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
      iconBg: 'bg-emerald-600 dark:bg-emerald-500 text-white',
      accent: 'border-l-emerald-500',
      glow: 'hover:shadow-emerald-500/10'
    },
    purple: {
      bg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
      iconBg: 'bg-purple-600 dark:bg-purple-500 text-white',
      accent: 'border-l-purple-500',
      glow: 'hover:shadow-purple-500/10'
    },
    amber: {
      bg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
      iconBg: 'bg-amber-600 dark:bg-amber-500 text-white',
      accent: 'border-l-amber-500',
      glow: 'hover:shadow-amber-500/10'
    },
    rose: {
      bg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
      iconBg: 'bg-rose-600 dark:bg-rose-500 text-white',
      accent: 'border-l-rose-500',
      glow: 'hover:shadow-rose-500/10'
    },
    cyan: {
      bg: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
      iconBg: 'bg-cyan-600 dark:bg-cyan-500 text-white',
      accent: 'border-l-cyan-500',
      glow: 'hover:shadow-cyan-500/10'
    }
  }[colorScheme] || colorStyles.blue;

  const hasChange = change !== undefined && change !== null;
  const isPositive = Number(change) > 0;
  const isNegative = Number(change) < 0;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${colorStyles.glow} border-l-4 ${colorStyles.accent}`}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <div className="flex items-baseline space-x-2">
            <h3 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {value}
            </h3>
          </div>
        </div>

        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-md ${colorStyles.iconBg}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80">
        {hasChange ? (
          <div className="flex items-center space-x-1.5">
            <span
              className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-bold ${
                isPositive
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                  : isNegative
                  ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              {isPositive && <TrendingUp className="h-3 w-3" />}
              {isNegative && <TrendingDown className="h-3 w-3" />}
              {!isPositive && !isNegative && <Minus className="h-3 w-3" />}
              {isPositive ? `+${Number(change).toFixed(1)}%` : `${Number(change).toFixed(1)}%`}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {changeLabel}
            </span>
          </div>
        ) : (
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {subtitle || 'Real-time metric'}
          </span>
        )}

        {subtitle && hasChange && (
          <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 truncate max-w-[120px]">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
