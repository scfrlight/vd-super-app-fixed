import React, { useEffect, useState } from 'react';
import { X, AlertCircle, Info } from './Icons';
import { useDeviceMode } from '../utils/deviceMode';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  removeToast: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, removeToast }) => {
  const { isMobile } = useDeviceMode();

  return (
    <div
      className={`fixed left-2 right-2 sm:left-auto sm:right-5 z-[9999] flex flex-col gap-2 pointer-events-none items-center sm:items-end ${
        isMobile ? 'bottom-[calc(68px+env(safe-area-inset-bottom,0px))]' : 'bottom-5'
      }`}
    >
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
      ))}
    </div>
  );
};

const Toast: React.FC<{ toast: ToastMessage; onClose: () => void }> = ({ toast, onClose }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => setIsVisible(true));
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 200);
    }, 3600);
    return () => clearTimeout(timer);
  }, [onClose]);

  const icons = {
    success: (
      <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path
          d="M3.5 9.5L7.2 13L14.5 5.5"
          stroke="var(--accent-podcast)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-check-draw"
        />
      </svg>
    ),
    error: <AlertCircle className="w-4 h-4 text-[var(--accent-mic)]" />,
    info: <Info className="w-4 h-4 text-[var(--text-muted)]" />,
  };

  return (
    <div
      className={`
        animate-toast-up pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-[12px] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-raised)] w-full max-w-[calc(100vw-16px)] sm:w-auto sm:min-w-[280px] sm:max-w-sm transition-all duration-200
        ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}
      `}
    >
      <div className="flex-shrink-0">{icons[toast.type]}</div>
      <p className="flex-1 text-xs font-medium leading-relaxed wrap-anywhere">{toast.message}</p>
      <button
        type="button"
        onClick={() => setIsVisible(false)}
        className="min-w-[32px] min-h-[32px] flex items-center justify-center text-[var(--text-subtle)] hover:text-[var(--text-primary)] rounded-full transition-colors flex-shrink-0"
        aria-label="Close"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
