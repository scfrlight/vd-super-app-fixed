import React from 'react';

interface AppLogoProps {
  size?: number;
  className?: string;
}

export const AppLogo: React.FC<AppLogoProps> = ({ size = 26, className = '' }) => {
  return (
    <div
      className={`inline-flex items-center justify-center rounded-[9px] bg-[var(--bg-raised)] border border-[var(--border-strong)] shadow-[var(--shadow-card)] flex-shrink-0 ${className}`}
      style={{ width: `${size}px`, height: `${size}px` }}
      aria-hidden="true"
    >
      <svg
        width={Math.round(size * 0.68)}
        height={Math.round(size * 0.68)}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Geometric studio frame + live soundwave motif */}
        <rect x="2.5" y="4" width="19" height="16" rx="4" stroke="var(--text-primary)" strokeWidth="1.5" strokeOpacity="0.85" />
        <path d="M6.5 14V10" stroke="#F2A93B" strokeWidth="1.75" strokeLinecap="round" />
        <path d="M10 16V8" stroke="#F26B5B" strokeWidth="1.75" strokeLinecap="round" />
        <path d="M13.5 15V9" stroke="#2FBF8F" strokeWidth="1.75" strokeLinecap="round" />
        <path d="M17 13.5V10.5" stroke="#5BB5F2" strokeWidth="1.75" strokeLinecap="round" />
      </svg>
    </div>
  );
};
