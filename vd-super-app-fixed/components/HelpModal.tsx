import React from 'react';
import { X, Info } from './Icons';
import { translations, Language } from '../utils/translations';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose, language }) => {
  if (!isOpen) return null;

  const t = translations[language];
  const help = t.helpContent;

  const FeatureHint: React.FC<{ title: string; hint: string }> = ({ title, hint }) => (
    <div className="bg-[var(--bg-surface)] p-4 rounded-[14px] border border-[var(--border-hairline)] shadow-[var(--shadow-card)]">
      <h4 className="font-display text-sm font-semibold text-[var(--text-primary)] mb-1.5">{title}</h4>
      <p className="text-xs text-[var(--text-muted)] leading-relaxed">{hint}</p>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-[100] bg-[var(--bg-base)] studio-atmosphere w-full h-[100dvh] flex flex-col overflow-hidden animate-tab-enter"
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)', paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="h-[52px] px-4 sm:px-6 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] flex items-center justify-between flex-shrink-0">
        <h3 className="font-display font-semibold text-[var(--text-primary)] flex items-center gap-2 text-sm truncate">
          <Info className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent-text)' }} />
          <span className="truncate">{t.helpContent.helpTitle}</span>
        </h3>
        <button
          onClick={onClose}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-[var(--bg-raised)] rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors flex-shrink-0"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-10 custom-scrollbar w-full min-h-0">
        <div className="max-w-5xl mx-auto space-y-8">
          <FeatureHint title="Overview" hint={help.overallAppDescription} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FeatureHint title="How to Start" hint={help.howToStart} />
            <FeatureHint title="Files & Camera" hint={help.fileUploadHint} />
            <FeatureHint title="Microphone" hint={help.micInputHint} />
            <FeatureHint title="YouTube" hint={help.youtubeInputHint} />
            <FeatureHint title="Text Input" hint={help.textInputHint} />
            <FeatureHint title="Text Extraction" hint={help.extractionHint} />
            <FeatureHint title="OCR Settings" hint={help.ocrSettingsHint} />
            <FeatureHint title="Podcast Gen" hint={help.podcastHint} />
            <FeatureHint title="Summarization" hint={help.summaryHint} />
            <FeatureHint title="Chat" hint={help.chatHint} />
            <FeatureHint title="Content Gen" hint={help.contentGenerationHint} />
            <FeatureHint title="Structured Data" hint={help.structuredDataHint} />
            <FeatureHint title="Read Aloud" hint={help.readAloudHint} />
            <FeatureHint title="Translation" hint={help.translationHint} />
            <FeatureHint title="Email Handling" hint={help.emailHandlingHint} />
            <FeatureHint title="Export Tools" hint={help.downloadExportCopyHint} />
          </div>
        </div>
      </div>
    </div>
  );
};
