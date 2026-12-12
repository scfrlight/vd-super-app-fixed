import React from 'react';
import { ImageDescriptionDepth } from '../types';

interface ImageDepthControlProps {
  value: ImageDescriptionDepth;
  onChange: (depth: ImageDescriptionDepth) => void;
  disabled?: boolean;
}

const DEPTH_OPTIONS: Array<{
  id: ImageDescriptionDepth;
  label: string;
  hint: string;
  tooltip: string;
}> = [
  {
    id: 'short',
    label: 'Краткое',
    hint: 'Краткий обзор • 2–3 мин аудио',
    tooltip: 'Краткое описание (~480–600 слов, 2–3 минуты аудио)',
  },
  {
    id: 'normal',
    label: 'Нормальное',
    hint: 'Сбалансированный разбор • ~5 мин аудио',
    tooltip: 'Сбалансированное описание (~900–1 100 слов, ~5 минут аудио)',
  },
  {
    id: 'detailed',
    label: 'Детальное',
    hint: 'Глубокий разбор • до 10 мин аудио',
    tooltip: 'Исчерпывающее описание (~1 800–2 200 слов, до 10 минут аудио): свет, цвета, детали, атмосфера',
  },
];

export const ImageDepthControl: React.FC<ImageDepthControlProps> = ({
  value,
  onChange,
  disabled = false,
}) => {
  const activeOption = DEPTH_OPTIONS.find((o) => o.id === value) || DEPTH_OPTIONS[1];

  return (
    <div
      className={`space-y-1.5 transition-opacity duration-150 ${
        disabled ? 'opacity-45 pointer-events-none' : ''
      }`}
    >
      <div
        role="radiogroup"
        aria-label="Глубина описания изображения"
        className="grid grid-cols-3 gap-1 p-1 rounded-full bg-[var(--bg-raised)] border border-[var(--border-hairline)]"
      >
        {DEPTH_OPTIONS.map((opt) => {
          const isActive = opt.id === value;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={isActive}
              title={opt.tooltip}
              disabled={disabled}
              onClick={() => onChange(opt.id)}
              className={`px-2 py-1.5 min-h-[34px] rounded-full text-[11px] font-medium leading-tight text-center transition-all duration-150 ease-out ${
                isActive
                  ? 'bg-[var(--bg-surface)] text-[var(--accent-files)] shadow-[var(--shadow-card)] font-semibold'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span className="block truncate">{opt.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between px-1">
        <span
          className={`text-[11px] font-mono tabular-nums transition-colors duration-150 ${
            value === 'detailed'
              ? 'text-[var(--accent-files)] font-medium'
              : 'text-[var(--text-subtle)]'
          }`}
        >
          {activeOption.hint}
        </span>
      </div>
    </div>
  );
};
