import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, Globe } from './Icons';
import { Language } from '../utils/translations';
import { useDeviceMode } from '../utils/deviceMode';
import { BottomSheet } from './BottomSheet';

interface LanguageDropdownProps {
  currentLanguage: Language;
  onSelectLanguage: (language: Language) => void;
  fullWidth?: boolean;
}

const languageOptions: { code: Language; label: string; name: string; subtitle: string }[] = [
  { code: 'English', label: 'EN', name: 'English', subtitle: 'Interface & prompts' },
  { code: 'Russian', label: 'RU', name: 'Русский', subtitle: 'Интерфейс и подсказки' },
  { code: 'Slovak', label: 'SK', name: 'Slovenčina', subtitle: 'Rozhranie a výzvy' },
];

export const LanguageDropdown: React.FC<LanguageDropdownProps> = ({
  currentLanguage,
  onSelectLanguage,
  fullWidth = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { isMobile } = useDeviceMode();

  const selectedOption = languageOptions.find((opt) => opt.code === currentLanguage) || languageOptions[0];

  useEffect(() => {
    if (!isOpen) return;
    const idx = languageOptions.findIndex((o) => o.code === currentLanguage);
    setHighlightedIndex(idx >= 0 ? idx : 0);
  }, [isOpen, currentLanguage]);

  useEffect(() => {
    if (isMobile) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return;
      if (event.key === 'Escape') {
        setIsOpen(false);
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        setHighlightedIndex((prev) => (prev + 1) % languageOptions.length);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setHighlightedIndex((prev) => (prev - 1 + languageOptions.length) % languageOptions.length);
      } else if (event.key === 'Enter' && languageOptions[highlightedIndex]) {
        event.preventDefault();
        onSelectLanguage(languageOptions[highlightedIndex].code);
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobile, isOpen, highlightedIndex, onSelectLanguage]);

  const handleSelect = (language: Language) => {
    onSelectLanguage(language);
    setIsOpen(false);
  };

  const renderOptions = () => (
    <div className={isMobile ? 'space-y-1' : 'p-1.5 space-y-0.5'}>
      {languageOptions.map((option, idx) => {
        const isSelected = option.code === currentLanguage;
        const isHighlighted = idx === highlightedIndex;
        return (
          <button
            key={option.code}
            type="button"
            role="option"
            aria-selected={isSelected}
            onMouseEnter={() => setHighlightedIndex(idx)}
            onClick={() => handleSelect(option.code)}
            style={{ animationDelay: `${idx * 20}ms` }}
            className={`animate-option-stagger flex items-center justify-between w-full text-left px-3 ${
              isMobile ? 'min-h-[46px] py-2.5' : 'py-2'
            } rounded-[8px] text-xs transition-colors duration-150 ${
              isSelected
                ? 'bg-[var(--section-tint)] text-[var(--text-primary)] font-semibold'
                : isHighlighted
                ? 'bg-[var(--bg-raised)] text-[var(--text-primary)]'
                : 'text-[var(--text-primary)] hover:bg-[var(--bg-raised)]'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-raised)] border border-[var(--border-hairline)] text-[var(--text-muted)]">
                {option.label}
              </span>
              <div className="min-w-0">
                <div className="truncate">{option.name}</div>
                <div className="text-[10px] text-[var(--text-subtle)] truncate">{option.subtitle}</div>
              </div>
            </div>
            {isSelected && <Check className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--section-accent)' }} />}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className={`relative ${fullWidth ? 'w-full' : ''}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`${
          fullWidth
            ? 'w-full min-h-[44px] px-3 justify-between'
            : isMobile
            ? 'min-h-[44px] px-2.5'
            : 'h-8 px-2.5'
        } rounded-[8px] bg-[var(--bg-surface)] hover:bg-[var(--bg-raised)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-mono font-medium transition-colors duration-150 ease-out flex items-center gap-1.5 cursor-pointer`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="flex items-center gap-1.5 min-w-0">
          <Globe className="w-3.5 h-3.5 text-[var(--text-muted)] flex-shrink-0" />
          <span className="truncate">{fullWidth ? `${selectedOption.name} (${selectedOption.label})` : selectedOption.label}</span>
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-[var(--text-subtle)] transition-transform duration-150 flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isMobile ? (
        <BottomSheet isOpen={isOpen} onClose={() => setIsOpen(false)} title="Language / Язык">
          {renderOptions()}
        </BottomSheet>
      ) : (
        isOpen && (
          <div
            role="listbox"
            className="animate-popover-enter origin-top-right absolute top-full right-0 mt-1.5 w-52 max-w-[calc(100vw-16px)] bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-[14px] shadow-[var(--shadow-popover)] z-50"
          >
            {renderOptions()}
          </div>
        )
      )}
    </div>
  );
};
