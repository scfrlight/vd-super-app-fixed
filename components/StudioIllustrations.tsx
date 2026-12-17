import React from 'react';

export const HostAvatarChip: React.FC<{
  host: 1 | 2;
  name?: string;
  size?: number;
}> = ({ host, name, size = 24 }) => {
  const isHost1 = host === 1;
  const bg = isHost1 ? 'rgba(242, 169, 59, 0.16)' : 'rgba(47, 191, 143, 0.16)';
  const ring = isHost1 ? 'rgba(242, 169, 59, 0.42)' : 'rgba(47, 191, 143, 0.42)';
  const stroke = isHost1 ? 'var(--accent-files)' : 'var(--accent-podcast)';

  return (
    <span
      className="inline-flex items-center justify-center rounded-full flex-shrink-0"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        backgroundColor: bg,
        border: `1px solid ${ring}`,
      }}
      title={name || (isHost1 ? 'Алекс' : 'София')}
      aria-hidden="true"
    >
      {isHost1 ? (
        <svg width={Math.round(size * 0.62)} height={Math.round(size * 0.62)} viewBox="0 0 20 20" fill="none">
          {/* Warm headphones + friendly silhouette for Host 1 (Алекс) */}
          <path d="M4.5 11V9.5C4.5 6.46 6.96 4 10 4C13.04 4 15.5 6.46 15.5 9.5V11" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
          <rect x="3" y="10" width="2.8" height="4.5" rx="1.2" stroke={stroke} strokeWidth="1.4" />
          <rect x="14.2" y="10" width="2.8" height="4.5" rx="1.2" stroke={stroke} strokeWidth="1.4" />
          <circle cx="10" cy="11.5" r="2.6" stroke={stroke} strokeWidth="1.4" />
        </svg>
      ) : (
        <svg width={Math.round(size * 0.62)} height={Math.round(size * 0.62)} viewBox="0 0 20 20" fill="none">
          {/* Studio condenser mic + spark for Host 2 (София) */}
          <rect x="7.5" y="3.5" width="5" height="8" rx="2.5" stroke={stroke} strokeWidth="1.5" />
          <path d="M5 9.5C5 12.26 7.24 14.5 10 14.5C12.76 14.5 15 12.26 15 9.5" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M10 14.5V17.2M7.5 17.2H12.5" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )}
    </span>
  );
};

export const EmptyScriptIllustration: React.FC = () => (
  <svg width="96" height="72" viewBox="0 0 96 72" fill="none" className="mx-auto" aria-hidden="true">
    <rect x="12" y="14" width="32" height="44" rx="7" stroke="var(--border-strong)" strokeWidth="1.4" fill="var(--bg-surface)" />
    <path d="M20 26H36M20 34H33M20 42H29" stroke="var(--text-subtle)" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="64" cy="36" r="18" stroke="var(--accent-podcast)" strokeOpacity="0.4" strokeWidth="1.4" strokeDasharray="3 3" />
    <path d="M55 39V33M60 43V29M65 41V31M70 38V34" stroke="var(--accent-podcast)" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const EmptyDropzoneIllustration: React.FC<{ active?: boolean }> = ({ active = false }) => (
  <div className="relative inline-flex items-center justify-center">
    {/* Rotating Subtle Studio Orbit Halo */}
    <svg
      width="104"
      height="82"
      viewBox="0 0 104 82"
      fill="none"
      className="mx-auto transition-transform duration-300"
      aria-hidden="true"
    >
      <g className={active ? 'animate-orbit-slow' : ''} style={{ transformOrigin: '60px 44px' }}>
        <circle
          cx="60"
          cy="44"
          r="21"
          stroke="var(--accent-files)"
          strokeOpacity={active ? '0.65' : '0.28'}
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
      </g>
      <rect
        x="14"
        y="12"
        width="44"
        height="50"
        rx="9"
        stroke="var(--border-strong)"
        strokeWidth="1.4"
        fill="var(--bg-surface)"
      />
      <path d="M24 26H48M24 34H44M24 42H37" stroke="var(--text-subtle)" strokeWidth="1.5" strokeLinecap="round" />
      <circle
        cx="60"
        cy="44"
        r="14"
        fill="var(--accent-files-tint)"
        stroke="var(--accent-files)"
        strokeWidth="1.6"
      />
      <path
        d="M60 49V39M56 43L60 39L64 43"
        stroke="var(--accent-files)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </div>
);

export const EmptyChatIllustration: React.FC = () => (
  <svg width="84" height="64" viewBox="0 0 84 64" fill="none" className="mx-auto" aria-hidden="true">
    <rect x="10" y="12" width="44" height="28" rx="9" stroke="var(--accent-chat)" strokeOpacity="0.55" strokeWidth="1.4" fill="var(--bg-surface)" />
    <path d="M20 23H42M20 30H34" stroke="var(--text-subtle)" strokeWidth="1.5" strokeLinecap="round" />
    <rect x="34" y="30" width="40" height="22" rx="8" stroke="var(--border-strong)" strokeWidth="1.4" fill="var(--bg-raised)" />
    <circle cx="46" cy="41" r="1.5" fill="var(--accent-chat)" />
    <circle cx="54" cy="41" r="1.5" fill="var(--accent-chat)" />
    <circle cx="62" cy="41" r="1.5" fill="var(--accent-chat)" />
  </svg>
);

export const StudioSkeletonLoader: React.FC<{ label: string }> = ({ label }) => (
  <div className="max-w-[680px] mx-auto w-full py-10 px-2 space-y-5 animate-tab-enter" role="status" aria-live="polite">
    <div className="flex items-center gap-3">
      <div className="flex items-end gap-1 h-5 px-2.5 py-1 rounded-full bg-[var(--section-tint)] border border-[var(--border-hairline)]">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="w-[3px] h-3 rounded-full studio-eq-bar"
            style={{
              backgroundColor: 'var(--section-accent)',
              animationDelay: `${i * 120}ms`,
            }}
          />
        ))}
      </div>
      <span className="text-sm font-medium text-[var(--text-primary)]">{label}</span>
    </div>

    <div className="space-y-3 rounded-[14px] p-5 bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
      <div className="h-3.5 w-2/5 rounded-full studio-shimmer" />
      <div className="h-3 w-full rounded-full studio-shimmer" />
      <div className="h-3 w-11/12 rounded-full studio-shimmer" />
      <div className="h-3 w-4/5 rounded-full studio-shimmer" />
      <div className="pt-2 grid grid-cols-3 gap-3">
        <div className="h-12 rounded-[8px] studio-shimmer" />
        <div className="h-12 rounded-[8px] studio-shimmer" />
        <div className="h-12 rounded-[8px] studio-shimmer" />
      </div>
    </div>
  </div>
);

export const StudioWaveform: React.FC<{ isPlaying: boolean; bars?: number }> = ({ isPlaying, bars = 14 }) => (
  <div className="flex items-end gap-[3px] h-5 flex-shrink-0" aria-hidden="true">
    {Array.from({ length: bars }).map((_, i) => (
      <span
        key={i}
        className={`w-[3px] rounded-full transition-all duration-200 ${isPlaying ? 'studio-eq-bar' : ''}`}
        style={{
          height: isPlaying ? '18px' : `${6 + ((i * 5) % 9)}px`,
          backgroundColor: isPlaying ? 'var(--accent-podcast)' : 'var(--text-subtle)',
          opacity: isPlaying ? 0.92 : 0.45,
          animationDelay: `${(i % 5) * 110}ms`,
          animationDuration: `${680 + (i % 4) * 140}ms`,
        }}
      />
    ))}
  </div>
);
