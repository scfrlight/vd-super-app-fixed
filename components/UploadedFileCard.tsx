import React from 'react';
import { File as FileIcon, X, Check, AlertCircle, ImageIcon, FileText, FileType2, Layers } from './Icons';
import { FileData } from '../types';
import { isPptxFile } from '../utils/pptxParser';

interface UploadedFileCardProps {
  fileData: FileData;
  index: number;
  onRemove: (index: number) => void;
  onSelect: (index: number) => void;
  isActive: boolean;
  isProcessing?: boolean;
  hasError?: boolean;
  isProcessed?: boolean;
}

export const UploadedFileCard: React.FC<UploadedFileCardProps> = ({
  fileData,
  index,
  onRemove,
  onSelect,
  isActive,
  isProcessing,
  hasError,
  isProcessed,
}) => {
  const { file, previewUrl } = fileData;
  const isImage = file.type.startsWith('image/');
  const isPdf = file.type === 'application/pdf';
  const isTxt = file.type === 'text/plain';
  const isDocx = file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const isPptx = isPptxFile(file);

  let IconComponent = FileIcon;
  let extBadge = 'FILE';

  if (isImage) {
    IconComponent = ImageIcon;
    extBadge = 'IMG';
  } else if (isPdf) {
    IconComponent = FileText;
    extBadge = 'PDF';
  } else if (isTxt) {
    IconComponent = FileText;
    extBadge = 'TXT';
  } else if (isDocx) {
    IconComponent = FileType2;
    extBadge = 'DOCX';
  } else if (isPptx) {
    IconComponent = Layers;
    extBadge = 'PPTX';
  }

  const sizeFormatted =
    file.size < 1024 * 1024
      ? `${Math.max(1, Math.round(file.size / 1024))} KB`
      : `${(file.size / 1024 / 1024).toFixed(2)} MB`;

  return (
    <div
      onClick={() => onSelect(index)}
      style={{ animationDelay: `${Math.min(index * 40, 240)}ms` }}
      className={`animate-option-stagger relative flex items-center gap-3 px-3 py-2.5 rounded-[12px] border transition-all duration-150 ease-out cursor-pointer group ${
        isActive
          ? 'bg-[var(--accent-files-tint)] border-[var(--accent-files)] shadow-[var(--shadow-card)]'
          : 'bg-[var(--bg-raised)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
      } ${hasError ? 'border-[var(--accent-mic)] bg-[var(--accent-mic-tint)]' : ''}`}
    >
      {/* Thumbnail or Progress Ring / File Icon */}
      <div className="relative w-10 h-10 rounded-[8px] flex items-center justify-center bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-hidden flex-shrink-0">
        {isImage && previewUrl && !isProcessing ? (
          <img src={previewUrl} alt="" className="w-full h-full object-cover" />
        ) : isProcessing ? (
          <svg className="w-6 h-6 -rotate-90" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" fill="none" stroke="var(--border-strong)" strokeWidth="2.2" />
            <circle
              cx="12"
              cy="12"
              r="9"
              fill="none"
              stroke="var(--accent-files)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="42 56"
              className="origin-center animate-spin"
            />
          </svg>
        ) : isProcessed ? (
          <Check className="w-4 h-4 animate-check-draw" style={{ color: 'var(--accent-podcast)' }} />
        ) : hasError ? (
          <AlertCircle className="w-4 h-4 text-[var(--accent-mic)]" />
        ) : (
          <IconComponent className="w-4 h-4 text-[var(--text-muted)]" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-xs font-medium truncate text-[var(--text-primary)]"
            title={file.name}
          >
            {file.name}
          </span>
        </div>
        <div className="flex items-center gap-2 mt-0.5 text-[11px] font-mono tabular-nums text-[var(--text-subtle)]">
          <span>{extBadge}</span>
          <span aria-hidden="true">·</span>
          <span>{sizeFormatted}</span>
          {isProcessing && (
            <>
              <span aria-hidden="true">·</span>
              <span style={{ color: 'var(--accent-files)' }}>Обработка…</span>
            </>
          )}
          {isProcessed && (
            <>
              <span aria-hidden="true">·</span>
              <span style={{ color: 'var(--accent-podcast)' }}>Готово</span>
            </>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onRemove(index);
        }}
        className="min-w-[44px] min-h-[44px] sm:min-w-[30px] sm:min-h-[30px] p-1 flex items-center justify-center rounded-full text-[var(--text-subtle)] hover:text-[var(--accent-mic)] hover:bg-[var(--accent-mic-tint)] transition-colors duration-150 opacity-85 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 flex-shrink-0"
        title="Remove file"
        aria-label={`Remove ${file.name}`}
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
