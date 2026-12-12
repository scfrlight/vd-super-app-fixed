import React, { useState, useEffect } from 'react';
import { Button } from './Button';
import { FileText, X, AlertCircle } from './Icons';
import { translations, Language } from '../utils/translations';
import { countWords } from '../services/geminiService';

interface TextInputCardProps {
  onProcessText: (text: string) => void;
  onTextProcessingError: (error: string) => void;
  onClearMainInput: () => void;
  isProcessingOverall: boolean;
  currentTextInput: string;
  language: Language;
}

export const TextInputCard: React.FC<TextInputCardProps> = ({
  onProcessText,
  onClearMainInput,
  isProcessingOverall,
  currentTextInput,
  language,
}) => {
  const [localTextInput, setLocalTextInput] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const t = translations[language];
  const wordCount = countWords(localTextInput);

  useEffect(() => {
    if (currentTextInput && currentTextInput !== localTextInput) {
      setLocalTextInput(currentTextInput);
    } else if (!currentTextInput && localTextInput) {
      setLocalTextInput('');
    }
  }, [currentTextInput]);

  const handleProcessText = () => {
    if (!localTextInput.trim()) {
      setLocalError(t.textInputPlaceholder);
      return;
    }
    setLocalError(null);
    onClearMainInput();
    onProcessText(localTextInput);
  };

  const handleClear = () => {
    setLocalTextInput('');
    setLocalError(null);
    onClearMainInput();
  };

  return (
    <div className="flex flex-col h-full gap-4 min-h-0 animate-tab-enter">
      <div className="flex-shrink-0">
        <h3 className="font-display text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
          <FileText className="w-4 h-4" style={{ color: 'var(--accent-text)' }} />
          <span>{t.textInputTitle}</span>
        </h3>
        <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">{t.textInputDesc}</p>
      </div>

      {localError && (
        <div className="flex items-start gap-2 text-xs text-[var(--accent-mic)] bg-[var(--accent-mic-tint)] px-3.5 py-2.5 rounded-[10px] border border-[rgba(242,107,91,0.28)] flex-shrink-0">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span className="wrap-anywhere">{localError}</span>
        </div>
      )}

      <div className="flex-1 min-h-0">
        <textarea
          value={localTextInput}
          onChange={(e) => {
            setLocalTextInput(e.target.value);
            if (localError) setLocalError(null);
          }}
          placeholder={t.textInputPlaceholder}
          className="w-full h-full min-h-[180px] p-3.5 border border-[var(--border-hairline)] bg-[var(--bg-raised)] text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] rounded-[8px] focus:outline-none focus:border-[var(--accent-text)] transition-colors text-base sm:text-sm leading-relaxed resize-none custom-scrollbar"
          disabled={isProcessingOverall}
          aria-label={t.textInputPlaceholder}
        />
      </div>

      <div className="flex gap-2 mt-auto flex-shrink-0">
        <Button
          onClick={handleProcessText}
          disabled={isProcessingOverall || !localTextInput.trim()}
          variant="primary"
          icon={<FileText className="w-4 h-4" />}
          className="flex-1"
        >
          {t.processText}
        </Button>
        <Button
          onClick={handleClear}
          disabled={isProcessingOverall || !localTextInput.trim()}
          variant="secondary"
          icon={<X className="w-4 h-4" />}
        >
          {t.clearText}
        </Button>
      </div>
      {localTextInput.trim() && (
        <p className="text-right text-[11px] font-mono tabular-nums text-[var(--text-subtle)] flex-shrink-0">
          {t.wordCount}: {wordCount}
        </p>
      )}
    </div>
  );
};