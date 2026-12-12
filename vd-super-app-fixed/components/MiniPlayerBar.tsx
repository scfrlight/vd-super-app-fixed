import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Headphones, Volume2, X, ChevronRight } from './Icons';
import { HostAvatarChip, StudioWaveform } from './StudioIllustrations';
import { Language } from '../utils/translations';

interface MiniPlayerBarProps {
  audioUrl: string;
  kind: 'podcast' | 'tts';
  host1Name?: string;
  host2Name?: string;
  fileName?: string;
  language: Language;
  isMobile: boolean;
  onOpenStudio?: () => void;
  onDismiss?: () => void;
}

const formatTime = (sec: number) => {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
};

export const MiniPlayerBar: React.FC<MiniPlayerBarProps> = ({
  audioUrl,
  kind,
  host1Name = 'Алекс',
  host2Name = 'София',
  fileName,
  language,
  isMobile,
  onOpenStudio,
  onDismiss,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const isRu = language === 'Russian';

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  }, [audioUrl]);

  useEffect(() => {
    const handleOtherAudio = (ev: Event) => {
      const detail = (ev as CustomEvent<string>).detail;
      if (detail !== 'mini-player' && audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
        setIsPlaying(false);
      }
    };
    window.addEventListener('vd-studio-audio-start', handleOtherAudio);
    return () => window.removeEventListener('vd-studio-audio-start', handleOtherAudio);
  }, []);

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      window.dispatchEvent(new CustomEvent('vd-studio-audio-start', { detail: 'mini-player' }));
      void el.play();
      setIsPlaying(true);
    }
  };

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      className={`studio-glass rounded-[18px] animate-toast-up overflow-hidden ${
        isMobile ? 'w-full' : 'w-[340px] max-w-[calc(100vw-32px)]'
      }`}
      data-section={kind === 'podcast' ? 'podcast' : 'text'}
    >
      <audio
        ref={audioRef}
        src={audioUrl}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
        className="hidden"
      />

      <div className="px-3 py-2 flex items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={togglePlay}
          className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#121110] transition-transform duration-150 active:scale-[0.94] flex-shrink-0 shadow-sm"
          style={{ backgroundColor: kind === 'podcast' ? 'var(--accent-podcast-solid)' : 'var(--accent-text-solid)' }}
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
        </button>

        <button
          type="button"
          onClick={() => {
            if (audioRef.current && !audioRef.current.paused) {
              audioRef.current.pause();
              setIsPlaying(false);
            }
            onOpenStudio?.();
          }}
          className="flex-1 min-w-0 flex items-center gap-2 text-left group"
        >
          {kind === 'podcast' ? (
            <span className="flex items-center -space-x-1.5 flex-shrink-0">
              <HostAvatarChip host={1} name={host1Name} size={22} />
              <HostAvatarChip host={2} name={host2Name} size={22} />
            </span>
          ) : (
            <span
              className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: 'var(--accent-text-tint)', color: 'var(--accent-text)' }}
            >
              <Volume2 className="w-3.5 h-3.5" />
            </span>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="font-display text-xs font-semibold text-[var(--text-primary)] truncate">
                {kind === 'podcast'
                  ? `${host1Name} & ${host2Name}`
                  : isRu
                  ? 'Озвучка текста'
                  : 'Read Aloud'}
              </span>
              {isPlaying && <StudioWaveform isPlaying={true} bars={5} />}
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-mono tabular-nums text-[var(--text-subtle)] truncate">
              <span>{formatTime(currentTime)} / {formatTime(duration)}</span>
              {fileName && <span className="truncate">· {fileName}</span>}
            </div>
          </div>

          {onOpenStudio && (
            <ChevronRight className="w-3.5 h-3.5 text-[var(--text-subtle)] group-hover:text-[var(--text-primary)] transition-colors flex-shrink-0" />
          )}
        </button>

        {onDismiss && (
          <button
            type="button"
            onClick={() => {
              if (audioRef.current) audioRef.current.pause();
              setIsPlaying(false);
              onDismiss();
            }}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--text-subtle)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)] transition-colors flex-shrink-0"
            aria-label={isRu ? 'Скрыть плеер' : 'Dismiss player'}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Slim Scrubber Track */}
      <div className="h-[2.5px] w-full bg-[var(--bg-raised)] overflow-hidden">
        <div
          className="h-full transition-[width] duration-150"
          style={{
            width: `${progress}%`,
            backgroundColor: kind === 'podcast' ? 'var(--accent-podcast-solid)' : 'var(--accent-text-solid)',
          }}
        />
      </div>
    </div>
  );
};
