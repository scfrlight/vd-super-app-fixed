import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Palette, Check, ChevronDown } from './Icons';
import { STUDIO_PALETTES, StudioPaletteId } from '../utils/palettes';
import { Language } from '../utils/translations';

interface PalettePickerProps {
  value: StudioPaletteId;
  onChange: (palette: StudioPaletteId) => void;
  language: Language;
  fullWidth?: boolean;
}

export const PalettePicker: React.FC<PalettePickerProps> = ({
  value,
  onChange,
  language,
  fullWidth = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const isRu = language === 'Russian';
  const activeMeta = STUDIO_PALETTES.find((p) => p.id === value) || STUDIO_PALETTES[0];

  useEffect(() => {
    if (fullWidth) return;
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [fullWidth]);

  if (fullWidth) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between px-0.5">
          <span className="studio-label flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5" style={{ color: 'var(--section-accent)' }} />
            <span>{isRu ? 'Палитра студии' : 'Studio Palette'}</span>
          </span>
          <span className="text-[11px] font-mono text-[var(--text-subtle)]">
            {isRu ? activeMeta.nameRu : activeMeta.nameEn}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {STUDIO_PALETTES.map((p) => {
            const active = p.id === value;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onChange(p.id)}
                className={`min-h-[48px] px-3 py-2 rounded-[12px] border text-left flex items-center justify-between gap-2 transition-all duration-150 ${
                  active
                    ? 'bg-[var(--section-tint)] border-[var(--section-accent)]'
                    : 'bg-[var(--bg-raised)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    {isRu ? p.nameRu : p.nameEn}
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                    {p.swatches.map((hex, i) => (
                      <span
                        key={i}
                        className="w-2.5 h-2.5 rounded-full ring-1 ring-black/15"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
                {active && <Check className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--section-accent)' }} />}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative flex-shrink-0">
      <motion.button
        type="button"
        whileTap={{ scale: 0.96 }}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`h-8 px-2.5 rounded-full border flex items-center gap-1.5 text-[11px] font-medium transition-colors duration-150 ${
          isOpen
            ? 'bg-[var(--bg-raised)] border-[var(--section-accent)] text-[var(--text-primary)]'
            : 'studio-raised-soft border-[var(--border-hairline)] hover:border-[var(--border-strong)] text-[var(--text-primary)]'
        }`}
        title={isRu ? 'Выбрать палитру' : 'Studio Palette'}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="flex items-center -space-x-1">
          {activeMeta.swatches.map((hex, idx) => (
            <span
              key={idx}
              className="w-2.5 h-2.5 rounded-full ring-1 ring-[var(--bg-surface)]"
              style={{ backgroundColor: hex }}
            />
          ))}
        </span>
        <span className="hidden lg:inline truncate max-w-[100px]">
          {isRu ? activeMeta.nameRu : activeMeta.nameEn}
        </span>
        <ChevronDown
          className={`w-3 h-3 text-[var(--text-subtle)] transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -4 }}
            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
            role="listbox"
            aria-label={isRu ? 'Палитра студии' : 'Studio Palette'}
            className="absolute right-0 mt-2 w-[272px] max-w-[calc(100vw-16px)] bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-[16px] shadow-[var(--shadow-popover)] p-2 z-50"
          >
            <div className="px-2 py-1.5 mb-1 border-b border-[var(--border-hairline)] flex items-center justify-between">
              <span className="studio-label">{isRu ? 'Цветовая палитра' : 'Studio Palette'}</span>
              <Palette className="w-3.5 h-3.5" style={{ color: 'var(--section-accent)' }} />
            </div>
            <div className="space-y-1">
              {STUDIO_PALETTES.map((p, idx) => {
                const active = p.id === value;
                return (
                  <motion.button
                    key={p.id}
                    type="button"
                    role="option"
                    aria-selected={active}
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    onClick={() => {
                      onChange(p.id);
                      setIsOpen(false);
                    }}
                    className={`w-full px-2.5 py-2 rounded-[10px] flex items-center justify-between gap-2.5 text-left transition-colors ${
                      active
                        ? 'bg-[var(--section-tint)] text-[var(--text-primary)] font-semibold'
                        : 'hover:bg-[var(--bg-raised)] text-[var(--text-primary)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-7 h-7 rounded-[8px] border border-[var(--border-strong)] flex items-center justify-center flex-shrink-0 overflow-hidden relative"
                        style={{ backgroundColor: p.basePreview }}
                      >
                        <span className="flex items-center gap-0.5">
                          {p.swatches.map((hex, i) => (
                            <span
                              key={i}
                              className="w-1.5 h-4 rounded-full"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </span>
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs truncate">{isRu ? p.nameRu : p.nameEn}</div>
                        <div className="text-[10px] text-[var(--text-subtle)] truncate">
                          {isRu ? p.subtitleRu : p.subtitleEn}
                        </div>
                      </div>
                    </div>
                    {active && <Check className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--section-accent)' }} />}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
