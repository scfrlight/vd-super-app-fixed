import React, { useEffect, useState } from 'react';
import { File as FileIcon, X, ImageIcon, FileText, FileType2, Layers, ZoomIn, ZoomOut, ChevronLeft, ChevronRight, Loader2, AlertCircle } from './Icons';
import { FileData } from '../types';
import { translations, Language } from '../utils/translations';
import { isPptxFile, parsePptxArrayBuffer, PptxSlide } from '../utils/pptxParser';

declare var mammoth: any;

interface PdfViewerProps {
  fileData: FileData | null;
  onClear?: () => void;
  currentFileIndex: number;
  totalFiles: number;
  onNavigateFile: (direction: 'prev' | 'next') => void;
  language?: Language;
}

export const PdfViewer: React.FC<PdfViewerProps> = ({
  fileData,
  onClear,
  currentFileIndex,
  totalFiles,
  onNavigateFile,
  language = 'English',
}) => {
  const [textContent, setTextContent] = useState<string | null>(null);
  const [htmlContent, setHtmlContent] = useState<string | null>(null);
  const [pptxSlides, setPptxSlides] = useState<PptxSlide[] | null>(null);
  const [zoom, setZoom] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const t = translations[language];

  useEffect(() => {
    setTextContent(null);
    setHtmlContent(null);
    setPptxSlides(null);
    setError(null);
    setZoom(1);
    setIsLoading(false);

    if (fileData) {
      const { file } = fileData;

      if (file.type === 'text/plain') {
        setIsLoading(true);
        const reader = new FileReader();
        reader.onload = (e) => {
          setTextContent(e.target?.result as string);
          setIsLoading(false);
        };
        reader.onerror = () => {
          setError('Failed to read text file.');
          setIsLoading(false);
        };
        reader.readAsText(file);
      } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        setIsLoading(true);
        const reader = new FileReader();
        reader.onload = (e) => {
          const arrayBuffer = e.target?.result as ArrayBuffer;
          if (typeof mammoth === 'undefined') {
            setError('Mammoth library not loaded.');
            setIsLoading(false);
            return;
          }
          mammoth
            .convertToHtml({ arrayBuffer })
            .then((result: any) => {
              setHtmlContent(result.value);
              setIsLoading(false);
            })
            .catch(() => {
              setError('Error generating preview for Word document.');
              setIsLoading(false);
            });
        };
        reader.onerror = () => {
          setError('Failed to read DOCX file.');
          setIsLoading(false);
        };
        reader.readAsArrayBuffer(file);
      } else if (isPptxFile(file)) {
        setIsLoading(true);
        const reader = new FileReader();
        reader.onload = (e) => {
          const arrayBuffer = e.target?.result as ArrayBuffer;
          parsePptxArrayBuffer(arrayBuffer, { ignoreHeadersFooters: false })
            .then((parsed) => {
              setPptxSlides(parsed.slides);
              setIsLoading(false);
            })
            .catch(() => {
              setError('Error generating preview for PowerPoint presentation.');
              setIsLoading(false);
            });
        };
        reader.onerror = () => {
          setError('Failed to read PPTX file.');
          setIsLoading(false);
        };
        reader.readAsArrayBuffer(file);
      }
    }
  }, [fileData]);

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 0.25, 3));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 0.25, 0.5));

  if (!fileData) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-12 text-center">
        <FileIcon className="w-8 h-8 text-zinc-400 dark:text-[#71717A] mb-3" />
        <h3 className="text-base font-semibold text-zinc-900 dark:text-[#F4F4F5] mb-1">No Document Selected</h3>
        <p className="text-zinc-500 dark:text-[#A1A1AA] max-w-xs text-sm">
          Select a file from the list or upload a new one to preview it here.
        </p>
      </div>
    );
  }

  const { file, previewUrl } = fileData;
  const isPdf = file.type === 'application/pdf';
  const isImage = file.type.startsWith('image/');
  const isTxt = file.type === 'text/plain';
  const isDocx = file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const isPptx = isPptxFile(file);

  let IconComponent = FileIcon;
  if (isImage) IconComponent = ImageIcon;
  else if (isPdf || isTxt) IconComponent = FileText;
  else if (isDocx) IconComponent = FileType2;
  else if (isPptx) IconComponent = Layers;

  const sizeFormatted =
    file.size < 1024 * 1024
      ? `${Math.max(1, Math.round(file.size / 1024))} KB`
      : `${(file.size / 1024 / 1024).toFixed(2)} MB`;

  return (
    <div className="flex flex-col h-full bg-[var(--bg-surface)] overflow-hidden relative max-w-full">
      <div className="min-h-[48px] px-3 sm:px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] flex-shrink-0">
        <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
          <IconComponent className="w-4 h-4 text-[var(--accent-files)] flex-shrink-0" />
          <span className="font-medium text-[var(--text-primary)] truncate text-xs" title={file.name}>
            {file.name}
          </span>
          <span className="text-[11px] font-mono tabular-nums text-[var(--text-subtle)] flex-shrink-0 whitespace-nowrap">
            · {sizeFormatted}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {totalFiles > 1 && (
            <div className="flex items-center gap-1 bg-[var(--bg-raised)] px-1.5 py-0.5 rounded-full border border-[var(--border-hairline)]">
              <button
                onClick={() => onNavigateFile('prev')}
                disabled={currentFileIndex === 0}
                className="p-1 rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-35"
                title={t.previousDocument}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-mono tabular-nums text-[var(--text-primary)] px-1.5">
                {currentFileIndex + 1} / {totalFiles}
              </span>
              <button
                onClick={() => onNavigateFile('next')}
                disabled={currentFileIndex === totalFiles - 1}
                className="p-1 rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-35"
                title={t.nextDocument}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {!isPdf && (
            <div className="flex items-center bg-[var(--bg-raised)] rounded-full px-1 py-0.5 border border-[var(--border-hairline)]">
              <button onClick={handleZoomOut} className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-mono tabular-nums w-10 text-center text-[var(--text-primary)]">
                {Math.round(zoom * 100)}%
              </span>
              <button onClick={handleZoomIn} className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {onClear && (
            <button
              onClick={onClear}
              className="p-1.5 hover:bg-[var(--accent-mic-tint)] rounded-full text-[var(--text-subtle)] hover:text-[var(--accent-mic)] transition-colors"
              title="Remove file"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 bg-[var(--bg-base)] relative min-h-0 flex items-center justify-center overflow-auto p-4 sm:p-6 custom-scrollbar">
        {isLoading && (
          <div className="flex flex-col items-center justify-center gap-2 text-[var(--text-muted)]">
            <Loader2 className="w-6 h-6 animate-spin" style={{ color: 'var(--accent-files)' }} />
            <span className="text-xs font-medium">Загрузка превью…</span>
          </div>
        )}

        {error && !isLoading && (
          <div className="flex flex-col items-center justify-center gap-2 text-[var(--accent-mic)]">
            <AlertCircle className="w-6 h-6" />
            <span className="text-xs font-medium">{error}</span>
          </div>
        )}

        {!isLoading && !error && (
          <>
            {isPdf && <iframe src={`${previewUrl}#toolbar=0&navpanes=0`} className="w-full h-full absolute inset-0 border-none" title="PDF Preview" />}
            {isImage && (
              <div className="overflow-auto max-w-full max-h-full flex items-center justify-center w-full h-full">
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="max-w-none transition-transform duration-150 ease-out rounded-[12px] shadow-[var(--shadow-card)] object-contain"
                  style={{ transform: `scale(${zoom})`, maxHeight: '100%', maxWidth: '100%' }}
                />
              </div>
            )}
            {isTxt && textContent && (
              <div
                className="w-full max-w-[760px] h-full bg-[var(--bg-surface)] p-4 sm:p-6 rounded-[14px] overflow-auto text-sm font-mono whitespace-pre-wrap wrap-anywhere text-[var(--text-primary)] leading-relaxed border border-[var(--border-hairline)] shadow-[var(--shadow-card)]"
                style={{ fontSize: `${zoom}em` }}
              >
                {textContent}
              </div>
            )}
            {isDocx && htmlContent && (
              <div
                className="w-full max-w-[760px] h-full bg-[var(--bg-surface)] p-5 sm:p-8 rounded-[14px] overflow-auto prose prose-sm prose-stone dark:prose-invert max-w-none wrap-anywhere border border-[var(--border-hairline)] shadow-[var(--shadow-card)]"
                style={{ zoom }}
              >
                <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
              </div>
            )}
            {isPptx && pptxSlides && (
              <div
                className="w-full max-w-[780px] h-full overflow-auto space-y-4 pr-1 custom-scrollbar"
                style={{ zoom }}
              >
                {pptxSlides.length === 0 ? (
                  <div className="bg-[var(--bg-surface)] p-6 rounded-[14px] border border-[var(--border-hairline)] text-center text-sm text-[var(--text-muted)]">
                    {language === 'Russian'
                      ? 'В этой презентации не найден текст на слайдах.'
                      : 'No slide text found in this presentation.'}
                  </div>
                ) : (
                  pptxSlides.map((slide) => (
                    <div
                      key={slide.slideNumber}
                      className="bg-[var(--bg-surface)] p-5 sm:p-6 rounded-[14px] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-hairline)]">
                        <span className="text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--accent-files-tint)] text-[var(--accent-files)] font-semibold">
                          {language === 'Russian' ? `Слайд ${slide.slideNumber}` : `Slide ${slide.slideNumber}`}
                        </span>
                      </div>
                      {slide.title && (
                        <h3 className="font-display text-base sm:text-lg font-semibold text-[var(--text-primary)] wrap-anywhere">
                          {slide.title}
                        </h3>
                      )}
                      {slide.subtitle && (
                        <p className="text-sm font-medium text-[var(--text-muted)] wrap-anywhere">
                          {slide.subtitle}
                        </p>
                      )}
                      {slide.bodyLines.length > 0 && (
                        <div className="space-y-1.5 text-sm text-[var(--text-primary)] leading-relaxed">
                          {slide.bodyLines.map((line, lineIdx) => (
                            <div
                              key={lineIdx}
                              className="flex items-start gap-2 wrap-anywhere"
                              style={{ paddingLeft: `${Math.min(4, line.level) * 16}px` }}
                            >
                              {(line.isBullet || line.level > 0) && (
                                <span className="text-[var(--accent-files)] mt-1.5 w-1.5 h-1.5 rounded-full bg-current flex-shrink-0" />
                              )}
                              <span>{line.text}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      {slide.tables.map((tbl, tIdx) => (
                        <div key={tIdx} className="overflow-x-auto rounded-[10px] border border-[var(--border-hairline)]">
                          <table className="w-full text-left text-xs border-collapse">
                            <tbody>
                              {tbl.rows.map((row, rIdx) => (
                                <tr
                                  key={rIdx}
                                  className={rIdx === 0 ? 'bg-[var(--bg-raised)] font-semibold' : 'border-t border-[var(--border-hairline)]'}
                                >
                                  {row.map((cell, cIdx) => (
                                    <td key={cIdx} className="px-3 py-2 text-[var(--text-primary)] align-top wrap-anywhere">
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ))}
                      {slide.notes && (
                        <div className="p-3 rounded-[10px] bg-[var(--bg-raised)] border border-[var(--border-hairline)] text-xs text-[var(--text-muted)] whitespace-pre-wrap wrap-anywhere">
                          <span className="font-semibold text-[var(--text-primary)]">
                            {language === 'Russian' ? 'Заметки докладчика: ' : 'Speaker notes: '}
                          </span>
                          {slide.notes}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
            {!isPdf && !isImage && !isTxt && !isDocx && !isPptx && (
              <div className="text-[var(--text-subtle)] text-sm">Формат предпросмотра не поддерживается</div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
