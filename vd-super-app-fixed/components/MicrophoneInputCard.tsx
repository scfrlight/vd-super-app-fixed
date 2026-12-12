import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from './Button';
import { Mic, Loader2, Play, Pause, X, AlertCircle, Ear, History, Trash2, Clock, ChevronLeft, Download } from './Icons';
import { transcribeAudio, countWords } from '../services/geminiService';
import { translations, Language } from '../utils/translations';

interface MicrophoneInputCardProps {
  onTranscribedText: (text: string) => void;
  onTranscriptionError: (error: string) => void;
  onClearMainInput: () => void;
  isTranscribing: boolean;
  isProcessingOverall: boolean;
  currentTranscribedText: string;
  language: Language;
}

interface HistoryItem {
  id: string;
  text: string;
  timestamp: number;
}

export const MicrophoneInputCard: React.FC<MicrophoneInputCardProps> = ({
  onTranscribedText,
  onTranscriptionError,
  onClearMainInput,
  isTranscribing,
  isProcessingOverall,
  currentTranscribedText,
  language,
}) => {
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const audioChunksRef = useRef<Blob[]>([]);
  const [recordedAudioBlob, setRecordedAudioBlob] = useState<Blob | null>(null);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [microphonePermissionError, setMicrophonePermissionError] = useState<string | null>(null);
  const [isRequestingPermission, setIsRequestingPermission] = useState(false);
  const audioPlaybackRef = useRef<HTMLAudioElement | null>(null);
  const [isPlayingRecorded, setIsPlayingRecorded] = useState(false);

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [viewMode, setViewMode] = useState<'record' | 'history'>('record');

  const t = translations[language];
  const wordCount = countWords(currentTranscribedText);

  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem('transcription_history');
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch (e) {
      console.error('Failed to load history', e);
    }
  }, []);

  const saveToHistory = (newItem: HistoryItem) => {
    setHistory((prev) => {
      const updatedHistory = [newItem, ...prev].slice(0, 50);
      localStorage.setItem('transcription_history', JSON.stringify(updatedHistory));
      return updatedHistory;
    });
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('transcription_history');
  };

  const exportHistory = () => {
    const exportData = JSON.stringify(history, null, 2);
    const blob = new Blob([exportData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcription-history-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setHistory((prev) => {
      const updatedHistory = prev.filter((item) => item.id !== id);
      localStorage.setItem('transcription_history', JSON.stringify(updatedHistory));
      return updatedHistory;
    });
  };

  useEffect(() => {
    return () => {
      if (recordedAudioUrl) URL.revokeObjectURL(recordedAudioUrl);
    };
  }, [recordedAudioUrl]);

  const requestMicrophonePermissionAndStartRecording = useCallback(async () => {
    setMicrophonePermissionError(null);
    setIsRequestingPermission(true);
    audioChunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      let selectedMimeType = 'audio/webm';
      if (MediaRecorder.isTypeSupported('audio/webm; codecs=opus')) {
        selectedMimeType = 'audio/webm; codecs=opus';
      } else if (MediaRecorder.isTypeSupported('audio/mp4; codecs=aac')) {
        selectedMimeType = 'audio/mp4; codecs=aac';
      } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
        selectedMimeType = 'audio/mp4';
      } else if (MediaRecorder.isTypeSupported('audio/wav')) {
        selectedMimeType = 'audio/wav';
      } else if (MediaRecorder.isTypeSupported('audio/ogg; codecs=opus')) {
        selectedMimeType = 'audio/ogg; codecs=opus';
      }

      const recorder = new MediaRecorder(stream, { mimeType: selectedMimeType });

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: selectedMimeType });
        if (audioBlob.size > 0) {
          setRecordedAudioBlob(audioBlob);
          setRecordedAudioUrl(URL.createObjectURL(audioBlob));
        }
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.onerror = (event: Event) => {
        const error = (event as any).error;
        setMicrophonePermissionError(`Recording error: ${error?.name || 'Error'} - ${error?.message || ''}`);
        setIsRecording(false);
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
      onClearMainInput();
    } catch (err: any) {
      let errorMessage = 'Microphone access denied or not supported.';
      if (err.name === 'NotAllowedError') {
        errorMessage = 'Microphone access was denied. Please allow permission in your browser settings.';
      } else if (err.name === 'NotFoundError') {
        errorMessage = 'No microphone found on this device.';
      } else if (err.name === 'NotReadableError') {
        errorMessage = 'Microphone is already in use by another application.';
      }
      setMicrophonePermissionError(errorMessage);
      setIsRecording(false);
    } finally {
      setIsRequestingPermission(false);
    }
  }, [onClearMainInput]);

  const stopRecording = useCallback(() => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      setIsRecording(false);
      setMediaRecorder(null);
    }
  }, [mediaRecorder]);

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const handleTranscribe = useCallback(async () => {
    if (!recordedAudioBlob) {
      onTranscriptionError('No audio to transcribe.');
      return;
    }
    onTranscribedText('');
    onTranscriptionError('');
    try {
      const base64Audio = await blobToBase64(recordedAudioBlob);
      const transcribedText = await transcribeAudio(base64Audio, recordedAudioBlob.type);

      if (!transcribedText || transcribedText.trim().length === 0) {
        throw new Error('Transcription returned empty text. Please try speaking clearly.');
      }

      onTranscribedText(transcribedText);

      saveToHistory({
        id: Date.now().toString(),
        text: transcribedText,
        timestamp: Date.now(),
      });
    } catch (err: any) {
      onTranscriptionError(err.message || 'Failed to transcribe audio.');
    }
  }, [recordedAudioBlob, onTranscribedText, onTranscriptionError]);

  const handleClear = useCallback(() => {
    if (recordedAudioUrl) URL.revokeObjectURL(recordedAudioUrl);

    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      mediaRecorder.stream.getTracks().forEach((track) => track.stop());
    }

    setMediaRecorder(null);
    setIsRecording(false);
    audioChunksRef.current = [];
    setRecordedAudioBlob(null);
    setRecordedAudioUrl(null);
    setMicrophonePermissionError(null);
    onClearMainInput();
  }, [recordedAudioUrl, mediaRecorder, onClearMainInput]);

  const togglePlayback = () => {
    if (!audioPlaybackRef.current) return;
    if (isPlayingRecorded) {
      audioPlaybackRef.current.pause();
      setIsPlayingRecorded(false);
    } else {
      audioPlaybackRef.current.play();
      setIsPlayingRecorded(true);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (viewMode === 'history') {
    return (
      <div className="flex flex-col h-full min-h-0 animate-tab-enter">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--border-hairline)] flex-shrink-0">
          <button
            onClick={() => setViewMode('record')}
            className="flex items-center min-h-[44px] sm:min-h-0 px-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            {t.micTitle}
          </button>
          <h3 className="font-display text-xs font-semibold text-[var(--text-primary)]">{t.historyTitle}</h3>
        </div>

        <div className="flex-1 overflow-y-auto py-3 custom-scrollbar min-h-0">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-[var(--text-subtle)] py-10">
              <History className="w-8 h-8 mb-2 opacity-40" />
              <p className="text-xs">{t.noHistory}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="group p-3.5 rounded-[12px] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)] transition-colors duration-150 cursor-pointer bg-[var(--bg-raised)]"
                  onClick={() => {
                    onTranscribedText(item.text);
                    setViewMode('record');
                  }}
                >
                  <div className="flex justify-between items-center mb-1.5">
                    <div className="flex items-center text-[11px] font-mono tabular-nums text-[var(--text-subtle)]">
                      <Clock className="w-3 h-3 mr-1" />
                      {formatDate(item.timestamp)}
                    </div>
                    <button
                      onClick={(e) => deleteHistoryItem(item.id, e)}
                      className="min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 p-1 flex items-center justify-center text-[var(--text-subtle)] hover:text-[var(--accent-mic)] rounded-full transition-colors opacity-85 sm:opacity-0 sm:group-hover:opacity-100"
                      title="Delete"
                      aria-label="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[var(--text-primary)] text-xs line-clamp-3 leading-relaxed wrap-anywhere">
                    {item.text}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-[var(--text-subtle)]">
                    <span>{countWords(item.text)} {t.wordCount}</span>
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity font-sans font-medium" style={{ color: 'var(--accent-mic)' }}>
                      {t.load}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {history.length > 0 && (
          <div className="pt-3 border-t border-[var(--border-hairline)] flex gap-2 flex-shrink-0">
            <Button variant="outline" onClick={exportHistory} className="flex-1 text-xs" icon={<Download className="w-3.5 h-3.5" />}>
              JSON
            </Button>
            <Button variant="danger" onClick={clearHistory} className="flex-1 text-xs" icon={<Trash2 className="w-3.5 h-3.5" />}>
              {t.clearHistory}
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full gap-4 min-h-0 animate-tab-enter">
      <div className="flex justify-between items-start flex-shrink-0">
        <div>
          <h3 className="font-display text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <Mic className="w-4 h-4" style={{ color: 'var(--accent-mic)' }} />
            <span>{t.micTitle}</span>
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">{t.micDesc}</p>
        </div>
        <button
          onClick={() => setViewMode('history')}
          className="min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 p-2 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)] rounded-full transition-colors flex-shrink-0"
          title={t.viewHistory}
          aria-label={t.viewHistory}
        >
          <History className="w-4 h-4" />
        </button>
      </div>

      {microphonePermissionError && (
        <div className="flex items-start gap-2 text-xs text-[var(--accent-mic)] bg-[var(--accent-mic-tint)] px-3.5 py-2.5 rounded-[10px] border border-[rgba(242,107,91,0.28)] flex-shrink-0">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span className="wrap-anywhere">{microphonePermissionError}</span>
        </div>
      )}

      {(!recordedAudioBlob || currentTranscribedText === '') && (
        <Button
          onClick={isRecording ? stopRecording : requestMicrophonePermissionAndStartRecording}
          isLoading={isRequestingPermission}
          disabled={isProcessingOverall}
          variant={isRecording ? 'danger' : 'primary'}
          icon={isRecording ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mic className="w-4 h-4" />}
          className="w-full flex-shrink-0"
        >
          {isRequestingPermission ? t.requestMic : isRecording ? t.stopRecord : t.startRecord}
        </Button>
      )}

      {isRecording && (
        <div className="flex items-center justify-center gap-3 p-3.5 rounded-[12px] bg-[var(--accent-mic-tint)] border border-[rgba(242,107,91,0.28)] text-[var(--accent-mic)] text-xs font-medium flex-shrink-0">
          <div className="flex items-end gap-1 h-4">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className="w-[3px] h-4 rounded-full studio-eq-bar"
                style={{ backgroundColor: 'var(--accent-mic)', animationDelay: `${i * 90}ms` }}
              />
            ))}
          </div>
          <span>Идёт запись…</span>
        </div>
      )}

      {recordedAudioBlob && (
        <div className="flex flex-col gap-3 flex-1 min-h-0 overflow-y-auto custom-scrollbar">
          <div className="flex items-center justify-between bg-[var(--bg-raised)] border border-[var(--border-hairline)] rounded-[12px] p-3 flex-shrink-0">
            <span className="text-xs font-medium text-[var(--text-primary)] flex items-center gap-2">
              <Ear className="w-4 h-4" style={{ color: 'var(--accent-mic)' }} /> {t.recordedAudio}
            </span>
            <button
              onClick={togglePlayback}
              className="min-w-[44px] min-h-[44px] sm:min-w-[34px] sm:min-h-[34px] p-1.5 flex items-center justify-center rounded-full text-[#121110] hover:brightness-105 transition-all active:scale-[0.95] flex-shrink-0"
              style={{ backgroundColor: 'var(--accent-mic-solid)' }}
              aria-label={isPlayingRecorded ? t.pauseAudio : t.playAudio}
            >
              {isPlayingRecorded ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <audio
              ref={audioPlaybackRef}
              src={recordedAudioUrl || ''}
              onEnded={() => setIsPlayingRecorded(false)}
              onPlay={() => setIsPlayingRecorded(true)}
              onPause={() => setIsPlayingRecorded(false)}
              className="hidden"
            />
          </div>
          {currentTranscribedText === '' && (
            <Button
              onClick={handleTranscribe}
              isLoading={isTranscribing}
              disabled={isProcessingOverall || !recordedAudioBlob}
              variant="primary"
              icon={<Ear className="w-4 h-4" />}
              className="w-full flex-shrink-0"
            >
              {t.transcribe}
            </Button>
          )}
          <Button
            onClick={handleClear}
            disabled={isProcessingOverall}
            variant="secondary"
            icon={<X className="w-4 h-4" />}
            className="w-full flex-shrink-0"
          >
            {t.clearMic}
          </Button>
          {currentTranscribedText && (
            <p className="text-right text-[11px] font-mono tabular-nums text-[var(--text-subtle)] mt-1 flex-shrink-0">
              {t.wordCount}: {wordCount}
            </p>
          )}
        </div>
      )}
    </div>
  );
};