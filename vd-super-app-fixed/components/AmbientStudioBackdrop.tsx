import React from 'react';

interface AmbientStudioBackdropProps {
  activeSection: 'files' | 'mic' | 'text' | 'podcast' | 'chat' | 'ailab';
}

export const AmbientStudioBackdrop: React.FC<AmbientStudioBackdropProps> = ({ activeSection }) => {
  const secondaryColor =
    activeSection === 'mic'
      ? 'var(--accent-files-solid)'
      : activeSection === 'podcast'
      ? 'var(--accent-text-solid)'
      : activeSection === 'chat'
      ? 'var(--accent-ailab-solid)'
      : 'var(--accent-podcast-solid)';

  const tertiaryColor =
    activeSection === 'files'
      ? 'var(--accent-mic-solid)'
      : activeSection === 'text'
      ? 'var(--accent-ailab-solid)'
      : 'var(--accent-files-solid)';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-0"
    >
      {/* Primary Section Reactive Aura */}
      <div
        className="animate-orb-a absolute -top-28 -left-20 w-[440px] h-[440px] rounded-full opacity-[0.22] dark:opacity-[0.20] blur-[88px] transition-colors duration-700"
        style={{ backgroundColor: 'var(--section-accent-solid)' }}
      />
      {/* Secondary Harmonic Aura */}
      <div
        className="animate-orb-b absolute top-1/4 -right-24 w-[400px] h-[400px] rounded-full opacity-[0.16] dark:opacity-[0.15] blur-[92px] transition-colors duration-700"
        style={{ backgroundColor: secondaryColor }}
      />
      {/* Subtle Bottom Horizon Wash */}
      <div
        className="animate-orb-a absolute -bottom-32 left-1/3 w-[380px] h-[360px] rounded-full opacity-[0.13] dark:opacity-[0.13] blur-[95px] transition-colors duration-700"
        style={{ backgroundColor: tertiaryColor, animationDelay: '-5s' }}
      />
    </div>
  );
};
