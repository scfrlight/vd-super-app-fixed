import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';

export type DeviceModePreference = 'auto' | 'desktop' | 'mobile';
export type EffectiveDeviceMode = 'desktop' | 'mobile';

const STORAGE_KEY = 'vd_device_mode';

const isMobileUserAgent = (): boolean => {
  if (typeof navigator === 'undefined') return false;
  return /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
};

const isCoarsePointer = (): boolean => {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(pointer: coarse)').matches;
};

export const detectAutoDeviceMode = (width: number, height: number): EffectiveDeviceMode => {
  if (width < 768) return 'mobile';
  // Handle phones rotated to landscape (e.g. 844x390) while keeping tablets (768-1024px) in Desktop/Tablet UI
  if (isCoarsePointer() && isMobileUserAgent() && height < 520) {
    return 'mobile';
  }
  return 'desktop';
};

const readStoredPreference = (): DeviceModePreference => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === 'desktop' || raw === 'mobile' || raw === 'auto') {
      return raw;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'auto';
};

interface DeviceModeContextValue {
  preference: DeviceModePreference;
  effectiveMode: EffectiveDeviceMode;
  isMobile: boolean;
  isTablet: boolean;
  isDesktopPreview: boolean;
  isKeyboardOpen: boolean;
  viewportWidth: number;
  viewportHeight: number;
  setPreference: (pref: DeviceModePreference) => void;
}

const DeviceModeContext = createContext<DeviceModeContextValue | null>(null);

export const DeviceModeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [preference, setPreferenceState] = useState<DeviceModePreference>(readStoredPreference);
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const [viewportHeight, setViewportHeight] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerHeight : 800
  );
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  const setPreference = useCallback((pref: DeviceModePreference) => {
    setPreferenceState(pref);
    try {
      localStorage.setItem(STORAGE_KEY, pref);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    const updateViewport = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setViewportWidth(w);
      setViewportHeight(h);

      const vv = window.visualViewport;
      if (vv) {
        document.documentElement.style.setProperty('--app-dvh', `${vv.height}px`);
        // Detect software keyboard when visualViewport shrinks significantly on narrow/touch devices
        const keyboardVisible = w < 768 && vv.height < h * 0.78;
        setIsKeyboardOpen(keyboardVisible);
      } else {
        document.documentElement.style.setProperty('--app-dvh', '100dvh');
        setIsKeyboardOpen(false);
      }
    };

    updateViewport();
    window.addEventListener('resize', updateViewport);
    window.addEventListener('orientationchange', updateViewport);
    window.visualViewport?.addEventListener('resize', updateViewport);
    window.visualViewport?.addEventListener('scroll', updateViewport);

    return () => {
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('orientationchange', updateViewport);
      window.visualViewport?.removeEventListener('resize', updateViewport);
      window.visualViewport?.removeEventListener('scroll', updateViewport);
    };
  }, []);

  const effectiveMode: EffectiveDeviceMode = useMemo(() => {
    if (preference === 'desktop' || preference === 'mobile') {
      return preference;
    }
    return detectAutoDeviceMode(viewportWidth, viewportHeight);
  }, [preference, viewportWidth, viewportHeight]);

  const isMobile = effectiveMode === 'mobile';
  const isTablet = effectiveMode === 'desktop' && viewportWidth >= 768 && viewportWidth <= 1024;
  const isDesktopPreview = isMobile && viewportWidth >= 768;

  // Ensure focused inputs/textareas scroll cleanly into view when the on-screen keyboard appears
  useEffect(() => {
    if (!isMobile) return;
    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const tag = target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
        setTimeout(() => {
          target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }, 180);
      }
    };
    document.addEventListener('focusin', handleFocusIn);
    return () => document.removeEventListener('focusin', handleFocusIn);
  }, [isMobile]);

  const value = useMemo<DeviceModeContextValue>(
    () => ({
      preference,
      effectiveMode,
      isMobile,
      isTablet,
      isDesktopPreview,
      isKeyboardOpen,
      viewportWidth,
      viewportHeight,
      setPreference,
    }),
    [preference, effectiveMode, isMobile, isTablet, isDesktopPreview, isKeyboardOpen, viewportWidth, viewportHeight, setPreference]
  );

  return <DeviceModeContext.Provider value={value}>{children}</DeviceModeContext.Provider>;
};

export const useDeviceMode = (): DeviceModeContextValue => {
  const ctx = useContext(DeviceModeContext);
  if (!ctx) {
    throw new Error('useDeviceMode must be used within a DeviceModeProvider');
  }
  return ctx;
};
