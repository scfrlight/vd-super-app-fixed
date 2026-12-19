import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  Check,
  Target,
  ListChecks,
  Scale,
  Compass,
  GraduationCap,
} from './Icons';
import { PodcastFidelityId } from '../types';
import { PODCAST_FIDELITY_OPTIONS, getPodcastFidelityById } from '../utils/podcastFidelity';
import { useDeviceMode } from '../utils/deviceMode';
import { BottomSheet } from './BottomSheet';

interface PodcastFidelityDropdownProps {
  value: PodcastFidelityId;
  onChange: (fidelity: PodcastFidelityId) => void;
  disabled?: boolean;
}

const renderFidelityIcon = (id: PodcastFidelityId, isActive: boolean) => {
  const cls = `w-4 h-4 flex-shrink-0 transition-colors duration-150 ${
    isActive
      ? 'text-[var(--accent-podcast)]'
      : 'text-[var(--text-subtle)] group-hover:text-[var(--text-primary)]'
  }`;

  switch (id) {
    case 'exact':
      return <Target className={cls} />;
    case 'close':
      return <ListChecks className={cls} />;
    case 'free':
      return <Compass className={cls} />;
    case 'training':
      return <GraduationCap className={cls} />;
    case 'balanced':
    default:
      return <Scale className={cls} />;
  }
};

export const PodcastFidelityDropdown: React.FC<PodcastFidelityDropdownProps> = ({
  value,
  onChange,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const { isMobile } = useDeviceMode();
  const selectedFidelity = getPodcastFidelityById(value);

  useEffect(() => {
    if (!isOpen) return;
    const idx = PODCAST_FIDELITY_OPTIONS.findIndex((o) => o.id === value);
    setHighlightedIndex(idx >= 0 ? idx : 0);
  }, [isOpen, value]);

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
        setHighlightedIndex((prev) => (prev + 1) % PODCAST_FIDELITY_OPTIONS.length);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setHighlightedIndex((prev) => (prev - 1 + PODCAST_FIDELITY_OPTIONS.length) % PODCAST_FIDELITY_OPTIONS.length);
      } else if (event.key === 'Enter' && PODCAST_FIDELITY_OPTIONS[highlightedIndex]) {
        event.preventDefault();
        onChange(PODCAST_FIDELITY_OPTIONS[highlightedIndex].id);
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobile, isOpen, highlightedIndex, onChange]);

  const renderOptions = () => (
    <div className={isMobile ? 'space-y-1' : 'max-h-[340px] overflow-y-auto custom-scrollbar p-1.5 space-y-0.5'}>
      {PODCAST_FIDELITY_OPTIONS.map((option, idx) => {
        const isSelected = option.id === value;
        const isHighlighted = idx === highlightedIndex;
        return (
          <button
            key={option.id}
            type="button"
            role="option"
            aria-selected={isSelected}
            title={option.tooltip}
            onMouseEnter={() => setHighlightedIndex(idx)}
            onClick={() => {
              onChange(option.id);
              setIsOpen(false);
            }}
            style={{ animationDelay: `${idx * 20}ms` }}
            className={`animate-option-stagger group w-full flex items-start justify-between gap-2.5 px-3 ${
              isMobile ? 'py-3 min-h-[44px]' : 'px-2.5 py-2'
            } rounded-[8px] text-left transition-colors duration-150 ${
              isSelected
                ? 'bg-[var(--accent-podcast-tint)] text-[var(--text-primary)]'
                : isHighlighted
                ? 'bg-[var(--bg-raised)] text-[var(--text-primary)]'
                : 'hover:bg-[var(--bg-raised)] text-[var(--text-primary)]'
            }`}
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="mt-0.5">{renderFidelityIcon(option.id, isSelected)}</div>
              <div className="min-w-0">
                <div className="text-xs font-semibold leading-snug text-[var(--text-primary)] wrap-anywhere">
                  {option.title}
                </div>
                <div className="text-[11px] text-[var(--text-muted)] leading-snug mt-0.5 wrap-anywhere">
                  {option.subtitle}
                </div>
              </div>
            </div>
            {isSelected && (
              <Check className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: 'var(--accent-podcast)' }} />
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className={`relative ${isMobile ? 'w-full' : ''}`} ref={containerRef}>
      <button
        type="button"
        disabled={disabled}
        title={selectedFidelity.tooltip}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`group inline-flex items-center justify-between gap-2 rounded-[8px] border text-xs transition-all duration-150 ease-out select-none disabled:opacity-45 disabled:cursor-not-allowed max-w-full ${
          isMobile ? 'w-full min-h-[44px] px-3 py-2' : 'h-9 px-3'
        } ${
          isOpen
            ? 'bg-[var(--bg-raised)] border-[var(--accent-podcast)] text-[var(--text-primary)]'
            : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] hover:bg-[var(--bg-raised)] hover:border-[var(--border-strong)] text-[var(--text-primary)]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className="text-[11px] font-medium text-[var(--text-muted)] whitespace-nowrap">
            Верность тексту:
          </span>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[var(--bg-raised)] border border-[var(--border-hairline)] font-medium text-[var(--text-primary)] min-w-0">
            {renderFidelityIcon(selectedFidelity.id, true)}
            <span className="truncate">{selectedFidelity.title}</span>
          </span>
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[var(--text-subtle)] flex-shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[var(--text-primary)]' : ''
          }`}
        />
      </button>

      {isMobile ? (
        <BottomSheet
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          title="Верность тексту"
          subtitle={`${PODCAST_FIDELITY_OPTIONS.length} режимов`}
        >
          {renderOptions()}
        </BottomSheet>
      ) : (
        isOpen && (
          <div
            role="listbox"
            aria-label="Верность тексту"
            className="animate-popover-enter origin-top-left absolute left-0 mt-2 w-[310px] sm:w-[350px] max-w-[calc(100vw-16px)] max-h-[calc(100dvh-32px)] bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-[14px] shadow-[var(--shadow-popover)] py-1.5 z-50"
          >
            <div className="px-3 py-1.5 border-b border-[var(--border-hairline)] flex items-center justify-between">
              <span className="text-[11px] font-medium text-[var(--text-muted)]">
                Верность тексту
              </span>
              <span className="studio-label">
                {`${PODCAST_FIDELITY_OPTIONS.length} режимов`}
              </span>
            </div>
            {renderOptions()}
          </div>
        )
      )}
    </div>
  );
};
