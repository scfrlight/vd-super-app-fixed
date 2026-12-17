import React, { useState } from 'react';
import { Youtube, AlertCircle } from './Icons';
import { Button } from './Button';
import { translations, Language } from '../utils/translations';
import { extractTextFromYouTube } from '../services/geminiService';

interface YouTubeInputProps {
  onExtract: (text: string, sourceUrls: string[]) => void;
  onError: (error: string) => void;
  onClearMainInput: () => void;
  isProcessingOverall: boolean;
  language: Language;
  onClose?: () => void;
}

export const YouTubeInput: React.FC<YouTubeInputProps> = ({
  onExtract,
  onError,
  onClearMainInput,
  isProcessingOverall,
  language,
  onClose,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [localProcessing, setLocalProcessing] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const t = translations[language];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) {
      setLocalError('Input cannot be empty.');
      return;
    }

    onClearMainInput();
    setLocalProcessing(true);
    setLocalError(null);
    onError('');

    try {
      const { text, sourceUrls } = await extractTextFromYouTube(inputValue, language);
      onExtract(text, sourceUrls);
      setInputValue('');
      if (onClose) onClose();
    } catch (err: any) {
      setLocalError(err.message || 'Failed to process YouTube request');
      onError(err.message || 'Failed to process YouTube request');
    } finally {
      setLocalProcessing(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 animate-tab-enter">
      {localError && (
        <div className="flex items-start gap-2 text-xs text-[var(--accent-mic)] bg-[var(--accent-mic-tint)] p-3 rounded-[10px] border border-[rgba(242,107,91,0.28)]">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span className="wrap-anywhere">{localError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="relative">
          <Youtube className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-subtle)] w-4 h-4" />
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={t.ytModalInputPlaceholder}
            className="w-full pl-10 pr-3.5 py-2.5 min-h-[44px] border border-[var(--border-hairline)] bg-[var(--bg-raised)] text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] rounded-[8px] focus:outline-none focus:border-[var(--section-accent)] transition-colors text-base sm:text-sm"
            disabled={isProcessingOverall || localProcessing}
            required
            aria-label={t.ytModalInputPlaceholder}
          />
        </div>

        <Button
          type="submit"
          disabled={isProcessingOverall || localProcessing || !inputValue.trim()}
          isLoading={localProcessing}
          variant="primary"
          className="w-full"
          icon={<Youtube className="w-4 h-4" />}
        >
          {localProcessing ? t.ytProcessing : t.ytButton}
        </Button>
      </form>
    </div>
  );
};
