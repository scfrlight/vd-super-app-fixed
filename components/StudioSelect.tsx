import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from './Icons';
import { useDeviceMode } from '../utils/deviceMode';
import { BottomSheet } from './BottomSheet';

export interface StudioSelectOption {
  value: string;
  label: string;
  subtitle?: string;
  icon?: React.ReactNode;
  group?: string;
}

interface StudioSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: StudioSelectOption[];
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  compact?: boolean;
}

export const StudioSelect: React.FC<StudioSelectProps> = ({
  value,
  onChange,
  options,
  label,
  placeholder = 'Select...',
  disabled = false,
  className = '',
  compact = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const { isMobile } = useDeviceMode();

  const selectedOption = options.find((o) => o.value === value);

  useEffect(() => {
    if (!isOpen) return;
    const idx = options.findIndex((o) => o.value === value);
    setHighlightedIndex(idx >= 0 ? idx : 0);
  }, [isOpen, options, value]);

  useEffect(() => {
    if (isMobile) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return;
      if (event.key === 'Escape') {
        setIsOpen(false);
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        setHighlightedIndex((prev) => (prev + 1) % Math.max(options.length, 1));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setHighlightedIndex((prev) => (prev - 1 + options.length) % Math.max(options.length, 1));
      } else if (event.key === 'Home') {
        event.preventDefault();
        setHighlightedIndex(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        setHighlightedIndex(Math.max(options.length - 1, 0));
      } else if (event.key === 'Enter' && highlightedIndex >= 0 && options[highlightedIndex]) {
        event.preventDefault();
        onChange(options[highlightedIndex].value);
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobile, isOpen, highlightedIndex, options, onChange]);

  const groupedOptions: Array<{ group?: string; items: Array<{ opt: StudioSelectOption; index: number }> }> = [];
  options.forEach((opt, index) => {
    const last = groupedOptions[groupedOptions.length - 1];
    if (last && last.group === opt.group) {
      last.items.push({ opt, index });
    } else {
      groupedOptions.push({ group: opt.group, items: [{ opt, index }] });
    }
  });

  const renderOptions = () => (
    <div className={isMobile ? 'space-y-1.5' : 'max-h-[300px] overflow-y-auto custom-scrollbar p-1.5 space-y-1'}>
      {groupedOptions.map((grp, gIdx) => (
        <div key={grp.group || `grp-${gIdx}`} className="space-y-0.5">
          {grp.group && (
            <div className="studio-label px-2.5 pt-2 pb-1">
              {grp.group}
            </div>
          )}
          {grp.items.map(({ opt, index }) => {
            const isSelected = opt.value === value;
            const isHighlighted = index === highlightedIndex;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(index)}
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                style={{ animationDelay: `${Math.min(index * 20, 220)}ms` }}
                className={`animate-option-stagger w-full flex items-center justify-between gap-2.5 px-3 ${
                  isMobile ? 'min-h-[46px] py-2.5' : 'py-2'
                } rounded-[8px] text-left transition-colors duration-150 ${
                  isSelected
                    ? 'bg-[var(--section-tint)] text-[var(--text-primary)] font-medium'
                    : isHighlighted
                    ? 'bg-[var(--bg-raised)] text-[var(--text-primary)]'
                    : 'text-[var(--text-primary)] hover:bg-[var(--bg-raised)]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {opt.icon && <span className="flex-shrink-0">{opt.icon}</span>}
                  <div className="min-w-0">
                    <div className="text-xs font-medium leading-snug truncate">{opt.label}</div>
                    {opt.subtitle && (
                      <div className="text-[11px] text-[var(--text-muted)] leading-snug truncate mt-0.5">
                        {opt.subtitle}
                      </div>
                    )}
                  </div>
                </div>
                {isSelected && (
                  <Check className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--section-accent)' }} />
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );

  return (
    <div className={`relative w-full ${className}`} ref={containerRef}>
      {label && (
        <label className="studio-label block mb-1.5">
          {label}
        </label>
      )}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`w-full flex items-center justify-between gap-2 px-3 rounded-[8px] border text-left transition-all duration-150 disabled:opacity-45 disabled:cursor-not-allowed ${
          isMobile ? 'min-h-[44px] py-2.5 text-sm' : compact ? 'h-9 text-xs' : 'min-h-[38px] py-2 text-xs'
        } ${
          isOpen
            ? 'bg-[var(--bg-raised)] border-[var(--section-accent)] text-[var(--text-primary)]'
            : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-raised)] text-[var(--text-primary)]'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0 flex-1">
          {selectedOption?.icon && <span className="flex-shrink-0">{selectedOption.icon}</span>}
          <span className="truncate font-medium">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[var(--text-muted)] flex-shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[var(--text-primary)]' : ''
          }`}
        />
      </button>

      {isMobile ? (
        <BottomSheet isOpen={isOpen} onClose={() => setIsOpen(false)} title={label || placeholder}>
          {renderOptions()}
        </BottomSheet>
      ) : (
        isOpen && (
          <div
            role="listbox"
            aria-label={label || placeholder}
            className="animate-popover-enter origin-top absolute left-0 right-0 mt-1.5 min-w-[220px] max-w-[calc(100vw-16px)] max-h-[calc(100dvh-32px)] bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-[12px] shadow-[var(--shadow-popover)] z-50"
          >
            {renderOptions()}
          </div>
        )
      )}
    </div>
  );
};
