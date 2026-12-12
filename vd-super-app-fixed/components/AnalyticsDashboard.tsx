import React from 'react';
import { StructuredDataResponse } from '../types';

interface AnalyticsDashboardProps {
  data: StructuredDataResponse[];
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ data }) => {
  const numericalData: { label: string; value: number }[] = [];

  data.forEach((block) => {
    if (block.type === 'form_field' && block.data) {
      Object.entries(block.data).forEach(([key, val]) => {
        const num = parseFloat(String(val));
        if (!isNaN(num)) {
          numericalData.push({ label: key, value: num });
        }
      });
    }
  });

  const maxVal = numericalData.length > 0 ? Math.max(...numericalData.map((n) => n.value), 1) : 1;

  return (
    <div className="max-w-[760px] mx-auto space-y-6">
      <div className="bg-zinc-50/70 dark:bg-[#15181C] p-6 rounded-xl border border-zinc-200 dark:border-white/[0.07]">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-[#F4F4F5] mb-4">Structured Data</h3>
        {numericalData.length > 0 ? (
          <div className="flex items-end gap-2 h-40">
            {numericalData.slice(0, 10).map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                <div
                  className="w-full bg-emerald-500 rounded-t-sm transition-colors duration-150 hover:bg-emerald-400 relative"
                  style={{ height: `${Math.min((d.value / maxVal) * 100, 100)}%` }}
                >
                  <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[11px] font-mono tabular-nums bg-zinc-900 text-zinc-100 px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                    {d.value}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-zinc-500 dark:text-[#71717A] truncate w-full text-center">
                  {d.label}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <pre className="text-xs font-mono text-zinc-700 dark:text-[#A1A1AA] whitespace-pre-wrap overflow-x-auto">
            {JSON.stringify(data, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
};