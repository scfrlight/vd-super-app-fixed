import React, { useMemo } from 'react';
import { computeDiff } from '../services/diffService';

interface DiffViewerProps {
  text1: string;
  text2: string;
}

export const DiffViewer: React.FC<DiffViewerProps> = ({ text1, text2 }) => {
  const diff = useMemo(() => computeDiff(text1, text2), [text1, text2]);

  return (
    <div className="w-full h-full bg-zinc-50/70 dark:bg-[#15181C] rounded-xl border border-zinc-200 dark:border-white/[0.07] p-5 font-mono text-[13px] leading-relaxed overflow-auto custom-scrollbar">
      {diff.map((part, index) => {
        let bgClass = '';
        let textClass = 'text-zinc-700 dark:text-[#D4D4D8]';

        if (part.type === 'insert') {
          bgClass = 'bg-emerald-500/15 dark:bg-emerald-500/20';
          textClass = 'text-emerald-700 dark:text-emerald-300';
        } else if (part.type === 'delete') {
          bgClass = 'bg-red-500/15 dark:bg-red-500/20 line-through opacity-70';
          textClass = 'text-red-700 dark:text-red-300';
        }

        return (
          <span key={index} className={`${bgClass} ${textClass} px-0.5 rounded`}>
            {part.value}
          </span>
        );
      })}
    </div>
  );
};
