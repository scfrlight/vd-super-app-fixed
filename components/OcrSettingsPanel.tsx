import React from 'react';
import { Settings, Check, FileCode, Eraser, FileText, X, GraduationCap } from './Icons';
import { OcrSettings } from '../types';
import { translations, Language, TranslationContent } from '../utils/translations';
import { StudioSelect } from './StudioSelect';

interface OcrSettingsPanelProps {
  settings: OcrSettings;
  onSettingsChange: (newSettings: OcrSettings) => void;
  language: Language;
  onClose?: () => void;
}

export const OcrSettingsPanel: React.FC<OcrSettingsPanelProps> = ({
  settings,
  onSettingsChange,
  language,
  onClose,
}) => {
  const t = translations[language];
  const languages = ['Auto', 'English', 'Russian', 'Slovak', 'Spanish', 'French', 'German'];

  const handleChange = (key: keyof OcrSettings, value: any) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  const smartOptions = {
    style: ['Literary', 'Scientific', 'Artistic', 'Business', 'Auto'],
    tone: ['Formal', 'Informal', 'Friendly', 'Neutral', 'Auto'],
    length: ['Full', 'Medium', 'Short', 'Auto'],
    complexity: ['Beginner', 'Intermediate', 'Advanced', 'Expert', 'Auto'],
    focus: ['Description', 'Instruction', 'Analysis', 'Summary', 'Auto'],
    purpose: ['Explain', 'Describe', 'Convince', 'Inform', 'Auto'],
  };

  const getTranslatedLabel = (value: string): string => {
    if (value === 'Auto') return t.stOptAuto;
    const translationKey = `stOpt${value}` as keyof TranslationContent;
    return (t[translationKey] as string) || value;
  };

  const toOptions = (arr: string[]) =>
    arr.map((opt) => ({
      value: opt,
      label: getTranslatedLabel(opt),
    }));

  return (
    <div className="bg-[var(--bg-surface)] rounded-[14px] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] overflow-hidden w-full h-full min-h-0 flex flex-col animate-tab-enter">
      <div className="px-4 py-3 border-b border-[var(--border-hairline)] flex items-center justify-between gap-2 flex-shrink-0 bg-[var(--bg-raised)]">
        <div className="flex items-center gap-2 min-w-0">
          <Settings className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent-files)' }} />
          <h3 className="font-display font-semibold text-[var(--text-primary)] text-xs truncate">
            {t.ocrSettingsTitle}
          </h3>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors duration-150"
            title={t.close}
            aria-label={t.close}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="p-4 space-y-5 overflow-y-auto custom-scrollbar flex-1 min-h-0">
        {/* Language Selection */}
        <StudioSelect
          label={t.ocrTargetLanguage}
          value={settings.language}
          onChange={(val) => handleChange('language', val)}
          options={languages.map((lang) => ({
            value: lang,
            label: lang === 'Auto' ? t.ocrAutoDetect : lang,
            subtitle: lang === 'Auto' ? 'Detect automatically' : undefined,
          }))}
        />

        {/* Output Format */}
        <div className="space-y-2">
          <label className="studio-label block">
            {t.ocrOutputFormat}
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleChange('outputFormat', 'markdown')}
              className={`flex items-center justify-center gap-2 min-h-[40px] py-2 px-3 rounded-[8px] border text-xs font-medium transition-all duration-150 ${
                settings.outputFormat === 'markdown'
                  ? 'border-[var(--accent-files)] bg-[var(--accent-files-tint)] text-[var(--accent-files)] font-semibold'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-raised)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <FileCode className="w-4 h-4" />
              <span>Markdown</span>
            </button>
            <button
              type="button"
              onClick={() => handleChange('outputFormat', 'text')}
              className={`flex items-center justify-center gap-2 min-h-[40px] py-2 px-3 rounded-[8px] border text-xs font-medium transition-all duration-150 ${
                settings.outputFormat === 'text'
                  ? 'border-[var(--accent-files)] bg-[var(--accent-files-tint)] text-[var(--accent-files)] font-semibold'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-raised)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Plain Text</span>
            </button>
          </div>
        </div>

        {/* Formatting Options */}
        <div className="space-y-2">
          <label className="studio-label block">
            {t.ocrCleaning}
          </label>
          <button
            type="button"
            onClick={() => handleChange('ignoreHeadersFooters', !settings.ignoreHeadersFooters)}
            className="w-full flex items-center justify-between p-3 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-raised)] hover:border-[var(--border-strong)] transition-colors duration-150 text-left"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Eraser
                className="w-4 h-4 flex-shrink-0"
                style={{ color: settings.ignoreHeadersFooters ? 'var(--accent-files)' : 'var(--text-subtle)' }}
              />
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-medium text-[var(--text-primary)]">{t.ocrIgnoreHeaders}</span>
                <span className="text-[11px] text-[var(--text-muted)]">{t.ocrIgnoreHeadersDesc}</span>
              </div>
            </div>
            <div
              className="w-4 h-4 rounded flex items-center justify-center flex-shrink-0 ml-2 border transition-colors"
              style={{
                backgroundColor: settings.ignoreHeadersFooters ? 'var(--accent-files-solid)' : 'transparent',
                borderColor: settings.ignoreHeadersFooters ? 'var(--accent-files-solid)' : 'var(--border-strong)',
                color: '#121110',
              }}
            >
              {settings.ignoreHeadersFooters && <Check className="w-3 h-3" />}
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleChange('trainingMode', !settings.trainingMode)}
            className="w-full flex items-center justify-between p-3 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-raised)] hover:border-[var(--border-strong)] transition-colors duration-150 text-left"
            style={
              settings.trainingMode
                ? { borderColor: 'var(--accent-podcast)', backgroundColor: 'var(--accent-podcast-tint)' }
                : undefined
            }
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <GraduationCap
                className="w-4 h-4 flex-shrink-0"
                style={{ color: settings.trainingMode ? 'var(--accent-podcast)' : 'var(--text-subtle)' }}
              />
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-medium text-[var(--text-primary)]">{t.trainingMode}</span>
                <span className="text-[11px] text-[var(--text-muted)]">{t.trainingModeDesc}</span>
              </div>
            </div>
            <div
              className="w-4 h-4 rounded flex items-center justify-center flex-shrink-0 ml-2 border transition-colors"
              style={{
                backgroundColor: settings.trainingMode ? 'var(--accent-podcast-solid)' : 'transparent',
                borderColor: settings.trainingMode ? 'var(--accent-podcast-solid)' : 'var(--border-strong)',
                color: '#121110',
              }}
            >
              {settings.trainingMode && <Check className="w-3 h-3" />}
            </div>
          </button>
        </div>

        {/* Smart Transcription Settings */}
        <div className="space-y-3 pt-4 border-t border-[var(--border-hairline)]">
          <label className="studio-label block">
            {t.smartSettingsTitle}
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <StudioSelect
              label={t.stStyle}
              value={settings.style}
              onChange={(v) => handleChange('style', v)}
              options={toOptions(smartOptions.style)}
              compact
            />
            <StudioSelect
              label={t.stTone}
              value={settings.tone}
              onChange={(v) => handleChange('tone', v)}
              options={toOptions(smartOptions.tone)}
              compact
            />
            <StudioSelect
              label={t.stLength}
              value={settings.length}
              onChange={(v) => handleChange('length', v)}
              options={toOptions(smartOptions.length)}
              compact
            />
            <StudioSelect
              label={t.stComplexity}
              value={settings.complexity}
              onChange={(v) => handleChange('complexity', v)}
              options={toOptions(smartOptions.complexity)}
              compact
            />
            <StudioSelect
              label={t.stFocus}
              value={settings.focus}
              onChange={(v) => handleChange('focus', v)}
              options={toOptions(smartOptions.focus)}
              compact
            />
            <StudioSelect
              label={t.stPurpose}
              value={settings.purpose}
              onChange={(v) => handleChange('purpose', v)}
              options={toOptions(smartOptions.purpose)}
              compact
            />
          </div>
        </div>
      </div>
    </div>
  );
};
