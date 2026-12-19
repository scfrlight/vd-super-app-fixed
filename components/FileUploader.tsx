import React, { useRef, useState } from 'react';
import { AlertCircle, Camera, ScanText, GraduationCap } from './Icons';
import { translations, Language } from '../utils/translations';
import { ImageDescriptionDepth } from '../types';
import { ImageDepthControl } from './ImageDepthControl';
import { EmptyDropzoneIllustration } from './StudioIllustrations';

interface FileUploaderProps {
  onFileSelect: (files: File[]) => void;
  error?: string | null;
  uploadedFileCount: number;
  onCameraOpen?: () => void;
  language: Language;
  smartDescriptionEnabled: boolean;
  onToggleSmartDescription: () => void;
  imageDescriptionDepth: ImageDescriptionDepth;
  onChangeImageDescriptionDepth: (depth: ImageDescriptionDepth) => void;
  trainingModeEnabled: boolean;
  onToggleTrainingMode: () => void;
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  onFileSelect,
  error,
  onCameraOpen,
  language,
  smartDescriptionEnabled,
  onToggleSmartDescription,
  imageDescriptionDepth,
  onChangeImageDescriptionDepth,
  trainingModeEnabled,
  onToggleTrainingMode,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = translations[language];

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(Array.from(e.target.files));
      e.target.value = '';
    }
  };

  return (
    <div className="w-full flex-1 min-h-0 flex flex-col gap-3.5 animate-tab-enter">
      <div
        className={`relative cursor-pointer min-h-[200px] flex-1 flex flex-col items-center justify-center w-full py-6 px-5 rounded-[14px] transition-all duration-200 ease-out border border-dashed group ${
          isDragging
            ? 'animate-drop-pulse border-[var(--accent-files)] bg-[var(--accent-files-tint)] shadow-[var(--shadow-card)]'
            : 'border-[var(--border-strong)] bg-[var(--bg-raised)] hover:border-[var(--accent-files)] hover:bg-[var(--accent-files-tint)]'
        } ${error ? 'border-[var(--accent-mic)] bg-[var(--accent-mic-tint)]' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="flex flex-col items-center justify-center text-center max-w-[260px]">
          <div className="mb-3 transition-transform duration-200 group-hover:-translate-y-0.5">
            <EmptyDropzoneIllustration />
          </div>

          <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            {t.clickToUpload}
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            {t.pasteHint}
          </p>
          <p className="text-[11px] font-mono text-[var(--text-subtle)] mt-3 tabular-nums">
            {t.supportedFormats}
          </p>

          {onCameraOpen && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onCameraOpen();
              }}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2 min-h-[40px] bg-[var(--bg-surface)] hover:bg-[var(--bg-base)] text-[var(--text-primary)] rounded-full transition-all duration-150 active:scale-[0.97] text-xs font-medium border border-[var(--border-hairline)] shadow-[var(--shadow-card)]"
            >
              <Camera className="w-3.5 h-3.5" style={{ color: 'var(--accent-files)' }} />
              <span>{t.takePhoto}</span>
            </button>
          )}
        </div>
        <input
          id="file-upload"
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept="image/*,.pdf,.txt,.docx,.pptx,.heic,.heif,application/vnd.openxmlformats-officedocument.presentationml.presentation"
          onClick={(e) => e.stopPropagation()}
          onChange={handleFileInput}
          multiple
        />
      </div>

      {/* Smart Description Toggle + Depth */}
      <div className="space-y-2.5 flex-shrink-0 pt-1">
        <button
          type="button"
          role="switch"
          aria-checked={smartDescriptionEnabled}
          onClick={onToggleSmartDescription}
          className="w-full px-3.5 py-2.5 min-h-[44px] rounded-[12px] flex items-center justify-between bg-[var(--bg-raised)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] transition-colors duration-150 text-left"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <ScanText
              className="w-4 h-4 flex-shrink-0"
              style={{ color: smartDescriptionEnabled ? 'var(--accent-files)' : 'var(--text-subtle)' }}
            />
            <span className="font-medium text-[var(--text-primary)] text-xs truncate">
              {t.smartDescription}
            </span>
          </div>
          <div
            className="relative w-10 h-5 rounded-full transition-colors duration-200 flex-shrink-0"
            style={{
              backgroundColor: smartDescriptionEnabled ? 'var(--accent-files-solid)' : 'var(--border-strong)',
            }}
          >
            <div
              className={`absolute top-0.5 left-0.5 bg-white w-4 h-4 rounded-full shadow-sm transition-transform duration-200 ${
                smartDescriptionEnabled ? 'translate-x-5' : ''
              }`}
            />
          </div>
        </button>

        <ImageDepthControl
          value={imageDescriptionDepth}
          onChange={onChangeImageDescriptionDepth}
          disabled={!smartDescriptionEnabled}
        />

        <button
          type="button"
          role="switch"
          aria-checked={trainingModeEnabled}
          onClick={onToggleTrainingMode}
          title={t.trainingModeDesc}
          className="w-full px-3.5 py-2.5 min-h-[44px] rounded-[12px] flex items-center justify-between bg-[var(--bg-raised)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] transition-colors duration-150 text-left"
          style={
            trainingModeEnabled
              ? { borderColor: 'var(--accent-podcast)', backgroundColor: 'var(--accent-podcast-tint)' }
              : undefined
          }
        >
          <div className="flex items-center gap-2.5 min-w-0 pr-2">
            <GraduationCap
              className="w-4 h-4 flex-shrink-0"
              style={{ color: trainingModeEnabled ? 'var(--accent-podcast)' : 'var(--text-subtle)' }}
            />
            <div className="min-w-0">
              <div className="font-medium text-[var(--text-primary)] text-xs truncate">
                {t.trainingMode}
              </div>
              <div className="text-[10px] text-[var(--text-muted)] truncate">
                {t.trainingModeDesc}
              </div>
            </div>
          </div>
          <div
            className="relative w-10 h-5 rounded-full transition-colors duration-200 flex-shrink-0"
            style={{
              backgroundColor: trainingModeEnabled ? 'var(--accent-podcast-solid)' : 'var(--border-strong)',
            }}
          >
            <div
              className={`absolute top-0.5 left-0.5 bg-white w-4 h-4 rounded-full shadow-sm transition-transform duration-200 ${
                trainingModeEnabled ? 'translate-x-5' : ''
              }`}
            />
          </div>
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2 text-xs text-[var(--accent-mic)] bg-[var(--accent-mic-tint)] px-3.5 py-2.5 rounded-[10px] border border-[rgba(242,107,91,0.25)] font-medium flex-shrink-0">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span className="wrap-anywhere">{error}</span>
        </div>
      )}
    </div>
  );
};
