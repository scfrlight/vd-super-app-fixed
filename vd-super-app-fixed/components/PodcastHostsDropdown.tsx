import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from './Icons';
import { Language } from '../utils/translations';
import { useDeviceMode } from '../utils/deviceMode';
import { BottomSheet } from './BottomSheet';
import { HostAvatarChip } from './StudioIllustrations';

interface HostPreset {
  id: string;
  male: string;
  female: string;
  subtitle?: string;
}

const HOST_PRESETS: HostPreset[] = [
  { id: 'alex-sofia', male: 'Алекс', female: 'София', subtitle: 'Студийный дуэт' },
  { id: 'viktor-julia', male: 'Виктор', female: 'Юлия', subtitle: 'Классическая пара' },
  { id: 'maxim-anna', male: 'Максим', female: 'Анна' },
  { id: 'artem-alisa', male: 'Артём', female: 'Алиса' },
  { id: 'dmitry-elena', male: 'Дмитрий', female: 'Елена' },
  { id: 'danya-masha', male: 'Даня', female: 'Маша' },
  { id: 'en-default', male: 'Alex', female: 'Sofia', subtitle: 'English studio duo' },
];

interface PodcastHostsDropdownProps {
  host1Name: string;
  host2Name: string;
  onChangeHost1: (name: string) => void;
  onChangeHost2: (name: string) => void;
  language: Language;
  disabled?: boolean;
}

export const PodcastHostsDropdown: React.FC<PodcastHostsDropdownProps> = ({
  host1Name,
  host2Name,
  onChangeHost1,
  onChangeHost2,
  language,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { isMobile } = useDeviceMode();
  const isRu = language === 'Russian';

  useEffect(() => {
    if (isMobile) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobile]);

  const displayPair = `${host1Name || 'Алекс'} ${isRu ? 'и' : '&'} ${host2Name || 'София'}`;

  const renderBody = () => (
    <div className="space-y-3">
      <div className="space-y-1">
        <span className="studio-label px-1 block">
          {isRu ? 'Готовые пары имён' : 'Preset pairs'}
        </span>
        <div className={`${isMobile ? 'space-y-1' : 'max-h-[192px] overflow-y-auto custom-scrollbar space-y-0.5 pr-0.5'}`}>
          {HOST_PRESETS.map((preset, idx) => {
            const isSelected = host1Name === preset.male && host2Name === preset.female;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  onChangeHost1(preset.male);
                  onChangeHost2(preset.female);
                  setIsOpen(false);
                }}
                style={{ animationDelay: `${idx * 20}ms` }}
                className={`animate-option-stagger w-full flex items-center justify-between gap-2 px-3 ${
                  isMobile ? 'min-h-[44px] py-2.5' : 'px-2.5 py-2'
                } rounded-[8px] text-xs transition-colors duration-150 ${
                  isSelected
                    ? 'bg-[var(--accent-podcast-tint)] text-[var(--text-primary)] font-semibold'
                    : 'text-[var(--text-primary)] hover:bg-[var(--bg-raised)]'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="flex items-center -space-x-1.5 flex-shrink-0">
                    <HostAvatarChip host={1} name={preset.male} size={20} />
                    <HostAvatarChip host={2} name={preset.female} size={20} />
                  </span>
                  <span className="truncate">
                    {preset.male} {isRu ? 'и' : '&'} {preset.female}
                  </span>
                  {preset.subtitle && (
                    <span className="text-[11px] text-[var(--text-subtle)] hidden sm:inline truncate">
                      · {preset.subtitle}
                    </span>
                  )}
                </span>
                {isSelected && (
                  <Check className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent-podcast)' }} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-2.5 border-t border-[var(--border-hairline)] space-y-2.5">
        <span className="studio-label block">
          {isRu ? 'Свои имена' : 'Custom names'}
        </span>
        <div className={`grid ${isMobile ? 'grid-cols-1 gap-2.5' : 'grid-cols-2 gap-2'}`}>
          <div className="space-y-1">
            <label className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-subtle)] flex items-center gap-1.5">
              <HostAvatarChip host={1} name={host1Name} size={16} />
              <span>Male</span>
            </label>
            <input
              type="text"
              value={host1Name}
              onChange={(e) => onChangeHost1(e.target.value)}
              placeholder="Алекс"
              className={`w-full px-2.5 ${
                isMobile ? 'min-h-[44px] text-base' : 'py-1.5 text-xs'
              } rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-raised)] text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[var(--accent-podcast)]`}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-subtle)] flex items-center gap-1.5">
              <HostAvatarChip host={2} name={host2Name} size={16} />
              <span>Female</span>
            </label>
            <input
              type="text"
              value={host2Name}
              onChange={(e) => onChangeHost2(e.target.value)}
              placeholder="София"
              className={`w-full px-2.5 ${
                isMobile ? 'min-h-[44px] text-base' : 'py-1.5 text-xs'
              } rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-raised)] text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[var(--accent-podcast)]`}
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className={`${
              isMobile ? 'w-full min-h-[44px] py-2.5 text-sm' : 'px-3.5 py-1.5 text-xs'
            } rounded-[8px] text-[#121110] font-semibold transition-all duration-150 hover:brightness-105 active:scale-[0.97]`}
            style={{ backgroundColor: 'var(--accent-podcast-solid)' }}
          >
            {isRu ? 'Готово' : 'Done'}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative w-full" ref={containerRef}>
      <label className="studio-label block mb-1.5">
        {isRu ? 'Имена участников' : 'Host Names'}
      </label>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className={`w-full flex items-center justify-between gap-2 px-3 ${
          isMobile ? 'min-h-[44px] py-2.5' : 'min-h-[38px] py-2'
        } rounded-[8px] border text-xs font-medium transition-colors duration-150 disabled:opacity-45 disabled:cursor-not-allowed ${
          isOpen
            ? 'bg-[var(--bg-raised)] border-[var(--accent-podcast)] text-[var(--text-primary)]'
            : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-raised)] text-[var(--text-primary)]'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <span className="flex items-center -space-x-1.5 flex-shrink-0">
            <HostAvatarChip host={1} name={host1Name} size={20} />
            <HostAvatarChip host={2} name={host2Name} size={20} />
          </span>
          <span className="truncate">{displayPair}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[var(--text-subtle)] flex-shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[var(--text-primary)]' : ''
          }`}
        />
      </button>

      {isMobile ? (
        <BottomSheet
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          title={isRu ? 'Имена участников' : 'Host Names'}
        >
          {renderBody()}
        </BottomSheet>
      ) : (
        isOpen && (
          <div
            role="dialog"
            aria-label={isRu ? 'Выбор имён участников' : 'Select host names'}
            className="animate-popover-enter origin-top-right absolute left-0 sm:left-auto sm:right-0 mt-2 w-full min-w-[290px] sm:w-[330px] max-w-[calc(100vw-16px)] max-h-[calc(100dvh-32px)] overflow-y-auto bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-[14px] shadow-[var(--shadow-popover)] p-3.5 z-50"
          >
            {renderBody()}
          </div>
        )
      )}
    </div>
  );
};
