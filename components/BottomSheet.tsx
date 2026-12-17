import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from './Icons';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const portalTarget =
    typeof document !== 'undefined'
      ? document.querySelector('.mobile-ui') || document.querySelector('[data-section]') || document.body
      : null;

  const sheetContent = (
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-black/55 backdrop-blur-[3px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Menu'}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet-enter w-full max-w-[min(430px,calc(100vw-16px))] sm:max-w-[min(32rem,calc(100vw-16px))] max-h-[calc(100dvh-32px)] flex flex-col bg-[var(--bg-surface)] border-t border-x border-[var(--border-strong)] rounded-t-[18px] shadow-[var(--shadow-raised)] overflow-hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="flex justify-center pt-2.5 pb-1 flex-shrink-0">
          <div className="w-9 h-1 rounded-full bg-[var(--border-strong)]" />
        </div>

        {(title || subtitle) && (
          <div className="px-4 py-2.5 border-b border-[var(--border-hairline)] flex items-center justify-between gap-2 flex-shrink-0">
            <div className="min-w-0">
              {title && (
                <h3 className="font-display text-sm font-semibold text-[var(--text-primary)] truncate">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="studio-label mt-0.5 truncate">
                  {subtitle}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] transition-colors flex-shrink-0"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 min-h-0">
          {children}
        </div>
      </div>
    </div>
  );

  return portalTarget ? createPortal(sheetContent, portalTarget) : sheetContent;
};
