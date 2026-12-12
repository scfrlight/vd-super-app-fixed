import React from 'react';
import { motion } from 'motion/react';
import { Camera, Mic, FileText, Youtube, PencilRuler, MicVocal, ArrowUpRight } from './Icons';
import { Language } from '../utils/translations';

interface StudioBentoGridProps {
  language: Language;
  compact?: boolean;
  onCameraOpen: () => void;
  onSelectMic: () => void;
  onSelectText: () => void;
  onSelectYoutube: () => void;
  onOpenAiLab: (tab: 'image' | 'voice') => void;
}

const handleSpotlightMove = (e: React.PointerEvent<HTMLElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
  const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
  e.currentTarget.style.setProperty('--mx', `${x.toFixed(1)}%`);
  e.currentTarget.style.setProperty('--my', `${y.toFixed(1)}%`);
};

export const StudioBentoGrid: React.FC<StudioBentoGridProps> = ({
  language,
  compact = false,
  onCameraOpen,
  onSelectMic,
  onSelectText,
  onSelectYoutube,
  onOpenAiLab,
}) => {
  const isRu = language === 'Russian';

  const tiles = [
    {
      id: 'camera',
      onClick: onCameraOpen,
      icon: <Camera className="w-4 h-4" />,
      title: isRu ? 'Камера' : 'Camera Scan',
      subtitle: isRu ? 'Фото документа' : 'Instant OCR snap',
      accent: 'var(--accent-files)',
      tint: 'var(--accent-files-tint)',
      badge: 'OCR',
    },
    {
      id: 'mic',
      onClick: onSelectMic,
      icon: <Mic className="w-4 h-4" />,
      title: isRu ? 'Диктофон' : 'Voice Note',
      subtitle: isRu ? 'Запись и текст' : 'Live speech input',
      accent: 'var(--accent-mic)',
      tint: 'var(--accent-mic-tint)',
      hasWave: true,
    },
    {
      id: 'text',
      onClick: onSelectText,
      icon: <FileText className="w-4 h-4" />,
      title: isRu ? 'Текст' : 'Paste Text',
      subtitle: isRu ? 'Заметки и статьи' : 'Notes & articles',
      accent: 'var(--accent-text)',
      tint: 'var(--accent-text-tint)',
      badge: 'PROSE',
    },
    {
      id: 'youtube',
      onClick: onSelectYoutube,
      icon: <Youtube className="w-4 h-4" />,
      title: 'YouTube',
      subtitle: isRu ? 'Разбор видео' : 'Video insights',
      accent: 'var(--accent-podcast)',
      tint: 'var(--accent-podcast-tint)',
      badge: 'LINK',
    },
  ];

  return (
    <div className="space-y-2.5 w-full min-w-0">
      <div className="flex items-center justify-between px-0.5">
        <span className="studio-label flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: 'var(--section-accent)' }} />
          <span>{isRu ? 'Быстрый старт студии' : 'Quick Studio Capture'}</span>
        </span>
        <span className="text-[10px] font-mono text-[var(--text-subtle)]">
          4 {isRu ? 'источника' : 'inputs'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {tiles.map((tile, idx) => (
          <motion.button
            key={tile.id}
            type="button"
            onClick={tile.onClick}
            onPointerMove={handleSpotlightMove}
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              delay: idx * 0.05,
              type: 'spring',
              stiffness: 420,
              damping: 28,
            }}
            whileHover={{ y: -2.5 }}
            whileTap={{ scale: 0.965 }}
            style={{ ['--card-glow' as string]: tile.tint }}
            className="studio-bento-card studio-spotlight p-3 text-left flex flex-col justify-between gap-2.5 min-h-[86px] min-w-0 group relative"
          >
            {/* Dynamic Colored Top Accent Line */}
            <span
              aria-hidden="true"
              className="absolute top-0 left-3 right-3 h-[2px] rounded-full opacity-55 group-hover:opacity-100 transition-opacity duration-200"
              style={{ backgroundColor: tile.accent }}
            />

            <div className="flex items-center justify-between gap-2 w-full relative z-10">
              <span
                className="w-8 h-8 rounded-[10px] flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:scale-110"
                style={{
                  backgroundColor: tile.tint,
                  color: tile.accent,
                  border: '1px solid rgba(255,255,255,0.08)',
                }}
              >
                {tile.icon}
              </span>

              <div className="flex items-center gap-1.5">
                {tile.hasWave ? (
                  <span className="inline-flex items-end gap-[2px] h-3.5 px-1.5 py-0.5 rounded-full" style={{ backgroundColor: tile.tint }}>
                    {[0.5, 0.95, 0.6, 0.85].map((h, bIdx) => (
                      <span
                        key={bIdx}
                        className="w-[2px] rounded-full studio-eq-bar"
                        style={{
                          height: `${Math.round(h * 10)}px`,
                          backgroundColor: tile.accent,
                          animationDelay: `${bIdx * 130}ms`,
                        }}
                      />
                    ))}
                  </span>
                ) : (
                  <span
                    className="text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded-full tracking-wider"
                    style={{ backgroundColor: tile.tint, color: tile.accent }}
                  >
                    {tile.badge}
                  </span>
                )}
                <ArrowUpRight className="w-3.5 h-3.5 text-[var(--text-subtle)] opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-primary)] transition-all" />
              </div>
            </div>

            <div className="min-w-0 relative z-10">
              <div className="font-display text-xs font-semibold text-[var(--text-primary)] truncate">
                {tile.title}
              </div>
              <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                {tile.subtitle}
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      {!compact && (
        <div className="grid grid-cols-2 gap-2.5">
          <motion.button
            type="button"
            onClick={() => onOpenAiLab('image')}
            onPointerMove={handleSpotlightMove}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.22, type: 'spring', stiffness: 420, damping: 28 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.965 }}
            style={{ ['--card-glow' as string]: 'var(--accent-ailab-tint)' }}
            className="studio-bento-card studio-spotlight px-3 py-2.5 min-h-[48px] flex items-center gap-2.5 text-left min-w-0"
          >
            <span
              className="w-7 h-7 rounded-[8px] flex items-center justify-center flex-shrink-0 relative z-10"
              style={{ backgroundColor: 'var(--accent-ailab-tint)', color: 'var(--accent-ailab)' }}
            >
              <PencilRuler className="w-3.5 h-3.5" />
            </span>
            <div className="min-w-0 relative z-10">
              <div className="font-display text-xs font-semibold text-[var(--text-primary)] truncate">AI Lab</div>
              <div className="text-[10px] font-mono text-[var(--text-subtle)] truncate">Image & Think</div>
            </div>
          </motion.button>

          <motion.button
            type="button"
            onClick={() => onOpenAiLab('voice')}
            onPointerMove={handleSpotlightMove}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.26, type: 'spring', stiffness: 420, damping: 28 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.965 }}
            style={{ ['--card-glow' as string]: 'var(--accent-ailab-tint)' }}
            className="studio-bento-card studio-spotlight px-3 py-2.5 min-h-[48px] flex items-center gap-2.5 text-left min-w-0"
          >
            <span
              className="w-7 h-7 rounded-[8px] flex items-center justify-center flex-shrink-0 relative z-10"
              style={{ backgroundColor: 'var(--accent-ailab-tint)', color: 'var(--accent-ailab)' }}
            >
              <MicVocal className="w-3.5 h-3.5" />
            </span>
            <div className="min-w-0 relative z-10">
              <div className="font-display text-xs font-semibold text-[var(--text-primary)] truncate">Voice Lab</div>
              <div className="text-[10px] font-mono text-[var(--text-subtle)] truncate">Voice clone</div>
            </div>
          </motion.button>
        </div>
      )}
    </div>
  );
};
