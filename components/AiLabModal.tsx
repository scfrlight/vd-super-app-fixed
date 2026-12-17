import React, { useState, useRef, useEffect } from 'react';
import { X, Palette, Trash2, MicVocal, Mic, Loader2, Play, Pause, Save, Upload, PencilRuler } from './Icons';
import { Button } from './Button';
import { generateImage, generateThinkingContent, editImage, fileToBase64 } from '../services/geminiService';
import { Language } from '../utils/translations';
import { CustomVoice } from '../types';

interface AiLabModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  addToast: (type: 'success' | 'error' | 'info', message: string) => void;
  customVoices?: CustomVoice[];
  onAddCustomVoice?: (voice: CustomVoice) => void;
  onRemoveCustomVoice?: (id: string) => void;
  initialTab?: 'image' | 'thinking' | 'voice';
}

export const AiLabModal: React.FC<AiLabModalProps> = ({
  isOpen,
  onClose,
  addToast,
  customVoices = [],
  onAddCustomVoice,
  onRemoveCustomVoice,
  initialTab = 'image',
}) => {
  const [activeTab, setActiveTab] = useState<'image' | 'thinking' | 'voice'>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  const [displayImage, setDisplayImage] = useState<{ url: string; base64: string; mimeType: string } | null>(null);
  const [imgPrompt, setImgPrompt] = useState('');
  const [editImgPrompt, setEditImgPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [thinkPrompt, setThinkPrompt] = useState('');
  const [thinkBudget, setThinkBudget] = useState(2048);
  const [thinkOutput, setThinkOutput] = useState('');

  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [voiceName, setVoiceName] = useState('');
  const [voiceGender, setVoiceGender] = useState<'Male' | 'Female'>('Male');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);
  const voiceFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  if (!isOpen) return null;

  const handleImageGen = async () => {
    if (!imgPrompt.trim()) return;
    setIsProcessing(true);
    setError(null);
    try {
      const url = await generateImage(imgPrompt);
      const matches = url.match(/^data:(.+);base64,(.+)$/);
      if (matches) setDisplayImage({ url, mimeType: matches[1], base64: matches[2] });
      addToast('success', 'Image Generated');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleImageEdit = async () => {
    if (!displayImage || !editImgPrompt.trim()) return;
    setIsProcessing(true);
    setError(null);
    try {
      const url = await editImage(displayImage.base64, displayImage.mimeType, editImgPrompt);
      const matches = url.match(/^data:(.+);base64,(.+)$/);
      if (matches) setDisplayImage({ url, mimeType: matches[1], base64: matches[2] });
      setEditImgPrompt('');
      addToast('success', 'Image Edited');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      try {
        const base64 = await fileToBase64(file);
        const url = URL.createObjectURL(file);
        setDisplayImage({ url, base64, mimeType: file.type });
      } catch {
        setError('Upload failed');
      }
    }
  };

  const handleThinking = async () => {
    if (!thinkPrompt.trim()) return;
    setIsProcessing(true);
    setError(null);
    setThinkOutput('');
    try {
      const res = await generateThinkingContent(thinkPrompt, thinkBudget, (_chunk, fullText) => {
        setThinkOutput(fullText);
      });
      setThinkOutput(res);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      setIsRecording(true);
    } catch {
      addToast('error', 'Microphone access denied');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleVoiceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      setAudioBlob(file);
      setAudioUrl(URL.createObjectURL(file));
      addToast('success', 'Audio sample uploaded');
    }
  };

  const saveVoice = () => {
    if (!voiceName.trim() || !audioBlob || !onAddCustomVoice) return;
    const newVoice: CustomVoice = {
      id: Date.now().toString(),
      name: voiceName,
      gender: voiceGender,
      audioBlob: audioBlob,
      previewUrl: audioUrl!,
    };
    onAddCustomVoice(newVoice);
    addToast('success', 'Custom voice saved!');
    setVoiceName('');
    setAudioBlob(null);
    setAudioUrl(null);
  };

  const toggleVoicePlayback = () => {
    if (!voiceAudioRef.current) return;
    if (isPlayingVoice) {
      voiceAudioRef.current.pause();
    } else {
      voiceAudioRef.current.play();
    }
    setIsPlayingVoice(!isPlayingVoice);
  };

  const inputClass =
    'w-full px-3.5 py-2.5 min-h-[44px] rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-raised)] text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[var(--accent-ailab)] transition-colors';

  return (
    <div
      data-section="ailab"
      className="fixed inset-0 z-[100] bg-[var(--bg-base)] studio-atmosphere w-full h-[100dvh] flex flex-col overflow-hidden animate-tab-enter"
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)', paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="h-[52px] px-4 sm:px-6 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] flex justify-between items-center flex-shrink-0">
        <h3 className="font-display text-sm font-semibold flex gap-2 items-center text-[var(--text-primary)] truncate">
          <PencilRuler className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent-ailab)' }} />
          <span className="truncate">AI Lab</span>
        </h3>
        <button
          onClick={onClose}
          aria-label="Close"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-[var(--bg-raised)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors flex-shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-col md:flex-row flex-1 overflow-hidden min-h-0">
        {/* Sidebar */}
        <div className="w-full md:w-56 border-b md:border-b-0 md:border-r border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2.5 sm:p-3 grid grid-cols-3 md:flex md:flex-col gap-1.5 flex-shrink-0">
          {[
            { id: 'image', label: 'Image Gen' },
            { id: 'thinking', label: 'Reasoning' },
            { id: 'voice', label: 'Voice Lab' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`min-h-[44px] md:min-h-0 px-2.5 sm:px-3 py-2 rounded-[8px] text-center md:text-left text-xs font-medium transition-all duration-150 truncate ${
                activeTab === tab.id
                  ? 'text-[#121110] font-semibold shadow-sm'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]'
              }`}
              style={activeTab === tab.id ? { backgroundColor: 'var(--accent-ailab-solid)' } : undefined}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 p-4 sm:p-6 md:p-10 overflow-y-auto custom-scrollbar min-h-0">
          {error && (
            <div className="max-w-3xl mx-auto mb-4 bg-[var(--accent-mic-tint)] border border-[rgba(242,107,91,0.28)] text-[var(--accent-mic)] px-4 py-3 rounded-[10px] text-xs wrap-anywhere">
              {error}
            </div>
          )}

          {activeTab === 'image' && (
            <div className="max-w-3xl mx-auto space-y-6 animate-tab-enter">
              <div className="bg-[var(--bg-surface)] p-5 sm:p-6 rounded-[14px] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] space-y-4">
                <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">Generate New Image</h4>
                <textarea
                  value={imgPrompt}
                  onChange={(e) => setImgPrompt(e.target.value)}
                  rows={3}
                  className={inputClass}
                  placeholder="Describe image..."
                />
                <div className="flex flex-wrap items-center gap-3">
                  <Button onClick={handleImageGen} isLoading={isProcessing} disabled={!imgPrompt}>
                    Generate
                  </Button>
                  <span className="studio-label">OR</span>
                  <input type="file" ref={fileInputRef} onChange={handleUpload} className="hidden" accept="image/*" />
                  <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
                    Upload Image
                  </Button>
                </div>
              </div>

              {displayImage && (
                <div className="bg-[var(--bg-surface)] p-5 sm:p-6 rounded-[14px] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] flex flex-col items-center">
                  <div className="relative group w-full flex justify-center">
                    <img src={displayImage.url} className="max-h-[460px] w-auto max-w-full rounded-[10px]" alt="Result" />
                    <button
                      onClick={() => setDisplayImage(null)}
                      className="absolute top-2 right-2 min-w-[36px] min-h-[36px] flex items-center justify-center bg-[#121110]/80 text-[#F3EEE7] rounded-full opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity hover:bg-[#F26B5B]"
                      aria-label="Clear image"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="w-full mt-5 pt-5 border-t border-[var(--border-hairline)]">
                    <h4 className="text-xs font-semibold text-[var(--text-primary)] mb-2.5 flex items-center gap-2">
                      <Palette className="w-4 h-4" style={{ color: 'var(--accent-ailab)' }} />
                      <span>Edit this Image</span>
                    </h4>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        value={editImgPrompt}
                        onChange={(e) => setEditImgPrompt(e.target.value)}
                        className={inputClass}
                        placeholder="Describe changes..."
                      />
                      <Button onClick={handleImageEdit} isLoading={isProcessing} disabled={!editImgPrompt}>
                        Edit
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'thinking' && (
            <div className="max-w-3xl mx-auto space-y-5 animate-tab-enter">
              <div className="bg-[var(--bg-surface)] p-5 sm:p-6 rounded-[14px] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] space-y-4">
                <textarea
                  value={thinkPrompt}
                  onChange={(e) => setThinkPrompt(e.target.value)}
                  className={`${inputClass} h-36`}
                  placeholder="Enter complex query..."
                />
                <div className="flex flex-col sm:flex-row gap-4 items-center">
                  <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
                    Budget: {thinkBudget}
                  </span>
                  <input
                    type="range"
                    min="1024"
                    max="32768"
                    step="1024"
                    value={thinkBudget}
                    onChange={(e) => setThinkBudget(Number(e.target.value))}
                    className="w-full sm:flex-1 accent-[#E86FA8]"
                  />
                  <Button onClick={handleThinking} isLoading={isProcessing} disabled={!thinkPrompt} className="w-full sm:w-auto">
                    Think
                  </Button>
                </div>
              </div>
              {thinkOutput && (
                <div className="p-5 sm:p-6 bg-[var(--bg-surface)] rounded-[14px] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] whitespace-pre-wrap wrap-anywhere text-sm leading-relaxed text-[var(--text-primary)]">
                  {thinkOutput}
                </div>
              )}
            </div>
          )}

          {activeTab === 'voice' && (
            <div className="max-w-3xl mx-auto space-y-6 animate-tab-enter">
              <div className="bg-[var(--bg-surface)] p-5 sm:p-6 rounded-[14px] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] space-y-6">
                <div>
                  <h3 className="font-display text-sm font-semibold flex items-center gap-2 text-[var(--text-primary)]">
                    <MicVocal className="w-4 h-4" style={{ color: 'var(--accent-ailab)' }} />
                    <span>Clone Voice</span>
                  </h3>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    Record a sample or upload an audio file to create a custom voice profile for podcasts.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="studio-label block">1. Record or Upload Sample</label>
                    <div className="flex gap-2">
                      {isRecording ? (
                        <Button variant="danger" onClick={stopRecording} className="flex-1" icon={<Loader2 className="animate-spin w-4 h-4" />}>
                          Stop
                        </Button>
                      ) : (
                        <Button variant="secondary" onClick={startRecording} className="flex-1" icon={<Mic className="w-4 h-4" />}>
                          Record Mic
                        </Button>
                      )}
                      <input type="file" ref={voiceFileInputRef} onChange={handleVoiceUpload} className="hidden" accept="audio/*" />
                      <Button variant="outline" onClick={() => voiceFileInputRef.current?.click()} className="flex-1" icon={<Upload className="w-4 h-4" />}>
                        Upload
                      </Button>
                    </div>

                    {audioUrl && (
                      <div className="flex items-center gap-3 p-3 bg-[var(--bg-raised)] rounded-[10px] border border-[var(--border-hairline)]">
                        <button
                          onClick={toggleVoicePlayback}
                          className="p-2 rounded-full text-[#121110]"
                          style={{ backgroundColor: 'var(--accent-ailab-solid)' }}
                        >
                          {isPlayingVoice ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        </button>
                        <span className="text-xs font-medium text-[var(--text-primary)]">Sample Ready</span>
                        <audio ref={voiceAudioRef} src={audioUrl} onEnded={() => setIsPlayingVoice(false)} className="hidden" />
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <label className="studio-label block">2. Configure Voice</label>
                    <input
                      value={voiceName}
                      onChange={(e) => setVoiceName(e.target.value)}
                      className={inputClass}
                      placeholder="Voice Name (e.g., My Voice)"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <label className="flex items-center gap-2 cursor-pointer px-3 py-2 min-h-[44px] sm:min-h-0 rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-raised)] text-xs text-[var(--text-primary)]">
                        <input type="radio" checked={voiceGender === 'Male'} onChange={() => setVoiceGender('Male')} name="gender" className="accent-[#E86FA8]" />
                        <span>Male</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer px-3 py-2 min-h-[44px] sm:min-h-0 rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-raised)] text-xs text-[var(--text-primary)]">
                        <input type="radio" checked={voiceGender === 'Female'} onChange={() => setVoiceGender('Female')} name="gender" className="accent-[#E86FA8]" />
                        <span>Female</span>
                      </label>
                    </div>
                    <Button onClick={saveVoice} disabled={!voiceName || !audioUrl} className="w-full" icon={<Save className="w-4 h-4" />}>
                      Train & Save Voice
                    </Button>
                  </div>
                </div>
              </div>

              {customVoices.length > 0 && (
                <div className="space-y-3">
                  <h3 className="studio-label">Saved Voices</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {customVoices.map((voice) => (
                      <div
                        key={voice.id}
                        className="p-3.5 bg-[var(--bg-surface)] rounded-[12px] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] flex justify-between items-center"
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-[8px] bg-[var(--bg-raised)] text-[var(--accent-ailab)]">
                            <MicVocal className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-[var(--text-primary)]">{voice.name}</div>
                            <div className="text-[11px] font-mono text-[var(--text-subtle)]">{voice.gender} · Custom</div>
                          </div>
                        </div>
                        <button
                          onClick={() => onRemoveCustomVoice && onRemoveCustomVoice(voice.id)}
                          className="p-1.5 hover:bg-[var(--accent-mic-tint)] text-[var(--text-subtle)] hover:text-[var(--accent-mic)] rounded-full transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
