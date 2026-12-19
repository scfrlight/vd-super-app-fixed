import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'motion/react';
import { AppStatus, FileData, InputTab, OcrSettings, SingleFileExtractionResult, OcrRecognitionLanguage, CustomVoice, PodcastStyleId, PodcastFidelityId, ImageDescriptionDepth, ContentViewMode, PodcastLanguage } from './types';
import { PPTX_MIME_TYPE } from './utils/pptxParser';
import { fileToBase64, extractTextFromDocument, generatePodcastScript, generatePodcastAudio, translateText, generateSpeech, setSafetyMode } from './services/geminiService';
import { FileUploader } from './components/FileUploader';
import { UploadedFileCard } from './components/UploadedFileCard';
import { ExtractionResult } from './components/ExtractionResult';
import { PdfViewer } from './components/PdfViewer';
import { Button } from './components/Button';
import { ScanText, Mic, FileText, Youtube, Settings, Sun, Moon, Mail, PencilRuler, Zap, Shield, ShieldAlert, Home, File as FileIcon, MicVocal, Info, Camera, Upload, Trash2, Headphones, MessageSquare, LayoutGrid, Monitor, Smartphone, Menu, PanelLeftClose, PanelLeftOpen, Eye, GraduationCap } from './components/Icons';
import { MicrophoneInputCard } from './components/MicrophoneInputCard';
import { CameraCaptureModal } from './components/CameraCaptureModal';
import { YouTubeInput } from './components/YouTubeInput';
import { TextInputCard } from './components/TextInputCard';
import { LanguageDropdown } from './components/LanguageDropdown';
import { OcrSettingsPanel } from './components/OcrSettingsPanel';
import { ToastContainer, ToastMessage, ToastType } from './components/Toast';
import { AppLogo } from './components/AppLogo';
import { HelpModal } from './components/HelpModal';
import { EmailHandlingModal } from './components/EmailHandlingModal';
import { AiLabModal } from './components/AiLabModal';
import { GeminiLiveModal } from './components/GeminiLiveModal';
import { BottomSheet } from './components/BottomSheet';
import { Language, translations } from './utils/translations';
import { useDeviceMode } from './utils/deviceMode';
import {
  saveFileToDB,
  saveResultToDB,
  removeFileFromDB,
  getAllFilesFromDB,
  getAllResultsFromDB,
  clearDB,
} from './services/storageService';
import { ImageDepthControl } from './components/ImageDepthControl';
import { EmptyDropzoneIllustration } from './components/StudioIllustrations';
import { MiniPlayerBar } from './components/MiniPlayerBar';
import { StudioBentoGrid } from './components/StudioBentoGrid';
import { AmbientStudioBackdrop } from './components/AmbientStudioBackdrop';
import { PalettePicker } from './components/PalettePicker';
import { getSavedPalette, PALETTE_STORAGE_KEY, StudioPaletteId } from './utils/palettes';

export default function App() {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [interfaceLanguage, setInterfaceLanguage] = useState<Language>('English');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [studioPalette, setStudioPalette] = useState<StudioPaletteId>(getSavedPalette);
  const [isSafetyOn, setIsSafetyOn] = useState(true);

  const t = translations[interfaceLanguage];

  const [activeTab, setActiveTab] = useState<InputTab>('files');
  const [uploadedFiles, setUploadedFiles] = useState<FileData[]>([]);
  const [currentFileIndex, setCurrentFileIndex] = useState<number>(0);
  const [extractedResults, setExtractedResults] = useState<SingleFileExtractionResult[]>([]);
  const activeResultIndex = extractedResults.length > 0 ? Math.min(currentFileIndex, extractedResults.length - 1) : 0;
  const currentResult = extractedResults[activeResultIndex] || null;

  const [transcribedText, setTranscribedText] = useState('');
  const [textInputContent, setTextInputContent] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [extractErrorMsg, setExtractErrorMsg] = useState<string | null>(null);
  const [safetyBlockedError, setSafetyBlockedError] = useState(false);
  const [fileProcessingStatus, setFileProcessingStatus] = useState<('idle' | 'processing' | 'success' | 'error')[]>([]);
  const [smartDescriptionEnabled, setSmartDescriptionEnabled] = useState(true);
  const [imageDescriptionDepth, setImageDescriptionDepth] = useState<ImageDescriptionDepth>('normal');
  const [showOcrSettings, setShowOcrSettings] = useState(false);
  const [ocrSettings, setOcrSettings] = useState<OcrSettings>({
    language: 'Auto' as OcrRecognitionLanguage,
    outputFormat: 'markdown',
    ignoreHeadersFooters: true,
    trainingMode: false,
    style: 'Auto',
    tone: 'Auto',
    length: 'Auto',
    complexity: 'Auto',
    focus: 'Auto',
    purpose: 'Auto',
  });

  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [podcastError, setPodcastError] = useState<string | null>(null);
  const [host1Voice, setHost1Voice] = useState('Fenrir');
  const [host2Voice, setHost2Voice] = useState('Kore');
  const [host1Name, setHost1Name] = useState('Алекс');
  const [host2Name, setHost2Name] = useState('София');
  const [podcastLanguage, setPodcastLanguage] = useState<PodcastLanguage>('English');
  const [podcastStyle, setPodcastStyle] = useState<PodcastStyleId>('standard');
  const [podcastFidelity, setPodcastFidelity] = useState<PodcastFidelityId>('balanced');
  const [customVoices, setCustomVoices] = useState<CustomVoice[]>([]);

  const [isTranslating, setIsTranslating] = useState(false);
  const [isShowingTranslated, setIsShowingTranslated] = useState(false);
  const [translatedLanguage, setTranslatedLanguage] = useState<Language>('English');
  const [isGeneratingTts, setIsGeneratingTts] = useState(false);
  const [ttsVoice, setTtsVoice] = useState('Puck');

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [showAiLabModal, setShowAiLabModal] = useState(false);
  const [aiLabInitialTab, setAiLabInitialTab] = useState<'image' | 'thinking' | 'voice'>('image');
  const [showEmailHandlingModal, setShowEmailHandlingModal] = useState(false);
  const [showLiveModal, setShowLiveModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  const {
    preference: devicePreference,
    isMobile,
    isTablet,
    isDesktopPreview,
    isKeyboardOpen,
    setPreference: setDevicePreference,
  } = useDeviceMode();

  const [isTabletSidebarCollapsed, setIsTabletSidebarCollapsed] = useState(false);
  const [mobileNavTab, setMobileNavTab] = useState<'files' | 'mic' | 'text' | 'podcast' | 'chat' | 'youtube'>('files');
  const [mobileFilesSubView, setMobileFilesSubView] = useState<'list' | 'preview'>('list');
  const [mobileTextSubTab, setMobileTextSubTab] = useState<'output' | 'input'>('output');
  const [mobileOutputViewMode, setMobileOutputViewMode] = useState<ContentViewMode>('text');
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showMobileMoreSheet, setShowMobileMoreSheet] = useState(false);
  const [miniPlayerDismissed, setMiniPlayerDismissed] = useState(false);

  const resultsRef = useRef<HTMLDivElement>(null);
  const addFileInputRef = useRef<HTMLInputElement>(null);
  const mainDropInputRef = useRef<HTMLInputElement>(null);
  const [isMainDragging, setIsMainDragging] = useState(false);

  const activeMiniAudioUrl = currentResult?.audioUrl || currentResult?.ttsAudioUrl || null;
  const activeMiniAudioKind: 'podcast' | 'tts' = currentResult?.audioUrl ? 'podcast' : 'tts';

  useEffect(() => {
    setMiniPlayerDismissed(false);
  }, [activeMiniAudioUrl]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    let cancelled = false;
    const restoreSession = async () => {
      try {
        const [savedFiles, resultsMap] = await Promise.all([
          getAllFilesFromDB(),
          getAllResultsFromDB(),
        ]);
        if (cancelled) return;
        if (savedFiles.length > 0) {
          setUploadedFiles(savedFiles);
          const statuses = savedFiles.map((f) =>
            resultsMap[f.id] ? 'success' : 'idle'
          ) as ('idle' | 'processing' | 'success' | 'error')[];
          setFileProcessingStatus(statuses);

          const restoredResults = savedFiles
            .map((f) => resultsMap[f.id])
            .filter((r): r is SingleFileExtractionResult => Boolean(r));
          if (restoredResults.length > 0) {
            setExtractedResults(restoredResults);
            setStatus(AppStatus.SUCCESS);
          }
        } else if (resultsMap['__manual__']) {
          setExtractedResults([resultsMap['__manual__']]);
          setStatus(AppStatus.SUCCESS);
        }
      } catch (err) {
        console.error('Failed to restore session from IndexedDB:', err);
      }
    };
    void restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (extractedResults.length > 0 && resultsRef.current && window.innerWidth < 1024) {
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }, [extractedResults]);

  const addToast = useCallback((type: ToastType, message: string) => {
    setToasts((p) => [...p, { id: Date.now().toString(), type, message }]);
  }, []);

  const removeToast = (id: string) => setToasts((p) => p.filter((t) => t.id !== id));

  useEffect(() => {
    if (errorMsg) {
      addToast('error', errorMsg);
    }
  }, [errorMsg, addToast]);

  const toggleSafetyMode = () => {
    const newState = !isSafetyOn;
    setIsSafetyOn(newState);
    setSafetyMode(!newState);
    addToast(newState ? 'info' : 'success', newState ? t.safetyOn : t.safetyOff);
  };

  const inferMimeType = (file: File): string => {
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const raw = (file.type || '').toLowerCase();
    if (ext === 'pptx') return PPTX_MIME_TYPE;
    if (raw === 'image/jpg') return 'image/jpeg';
    if (raw && raw !== 'application/octet-stream') return raw;
    const map: Record<string, string> = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      webp: 'image/webp',
      gif: 'image/gif',
      heic: 'image/heic',
      heif: 'image/heif',
      bmp: 'image/bmp',
      pdf: 'application/pdf',
      txt: 'text/plain',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      pptx: PPTX_MIME_TYPE,
    };
    return map[ext] || 'application/octet-stream';
  };

  const prepareFilePayload = async (
    file: File,
    mimeType: string
  ): Promise<{ base64Data: string; mimeType: string }> => {
    const shouldNormalizeImage =
      mimeType.startsWith('image/') &&
      (file.size > 3.5 * 1024 * 1024 ||
        mimeType === 'image/heic' ||
        mimeType === 'image/heif' ||
        mimeType === 'image/bmp');

    if (shouldNormalizeImage) {
      try {
        const objectUrl = URL.createObjectURL(file);
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = () => reject(new Error('Image decode failed'));
          el.src = objectUrl;
        });
        URL.revokeObjectURL(objectUrl);

        const maxDim = 2048;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const scale = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
          const base64Data = dataUrl.split(',')[1];
          if (base64Data) {
            return { base64Data, mimeType: 'image/jpeg' };
          }
        }
      } catch {
        // Fallback to raw base64 if browser cannot draw this image format onto canvas
      }
    }

    const base64Data = await fileToBase64(file);
    return { base64Data, mimeType };
  };

  const handleFileSelect = useCallback((files: File[]) => {
    if (!files || files.length === 0) return;

    const newFiles: FileData[] = files.map((file) => {
      const normalizedType = inferMimeType(file);
      const normalizedFile =
        file.type === normalizedType ? file : new File([file], file.name, { type: normalizedType });

      return {
        id: Math.random().toString(36).slice(2, 11),
        file: normalizedFile,
        previewUrl: URL.createObjectURL(normalizedFile),
        name: file.name,
        type: normalizedType,
        size: file.size,
      };
    });

    setUploadedFiles((prev) => {
      const next = [...prev, ...newFiles];
      setCurrentFileIndex(prev.length);
      return next;
    });
    setFileProcessingStatus((prev) => [...prev, ...new Array(newFiles.length).fill('idle')]);
    setExtractedResults([]);
    setExtractErrorMsg(null);
    setSafetyBlockedError(false);
    setStatus(AppStatus.IDLE);
    setShowOcrSettings(false);
    setActiveTab('files');

    void Promise.allSettled(newFiles.map((fd) => saveFileToDB(fd))).catch((err) => {
      console.error('Failed to save file to DB:', err);
    });
  }, []);

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (activeTab !== 'files') return;
      if (e.clipboardData && e.clipboardData.files.length > 0) {
        e.preventDefault();
        const pastedFiles = Array.from(e.clipboardData.files);
        if (uploadedFiles.length + pastedFiles.length > 10) {
          addToast('error', 'Max 10 files allowed.');
          return;
        }
        handleFileSelect(pastedFiles);
        addToast('success', 'File pasted!');
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [uploadedFiles, handleFileSelect, addToast, activeTab]);

  const handleExtract = async () => {
    if (uploadedFiles.length === 0) return;
    setStatus(AppStatus.PROCESSING);
    setIsShowingTranslated(false);
    setSafetyBlockedError(false);
    setExtractErrorMsg(null);

    const newStatuses = new Array(uploadedFiles.length).fill('processing') as ('idle' | 'processing' | 'success' | 'error')[];
    setFileProcessingStatus([...newStatuses]);

    const concurrencyLimit = 2;
    const results: PromiseSettledResult<{ fileId: string; fileName: string; text: string }>[] = new Array(uploadedFiles.length);
    let firstErrorMessage: string | null = null;

    let currentIndex = 0;
    const processNext = async (): Promise<void> => {
      while (currentIndex < uploadedFiles.length) {
        const i = currentIndex++;
        const file = uploadedFiles[i];
        try {
          const { base64Data, mimeType } = await prepareFilePayload(file.file, file.type);
          const text = await extractTextFromDocument(base64Data, mimeType, ocrSettings, false, interfaceLanguage, smartDescriptionEnabled, imageDescriptionDepth);
          setFileProcessingStatus((prev) => {
            const next = [...prev];
            next[i] = 'success';
            return next;
          });
          results[i] = { status: 'fulfilled', value: { fileId: file.id, fileName: file.name, text } };
        } catch (e) {
          const message = (e as any)?.message || 'Extraction failed';
          if (!firstErrorMessage) {
            firstErrorMessage = message;
          }
          if (message.includes('Safety Filters')) {
            setSafetyBlockedError(true);
          }
          setFileProcessingStatus((prev) => {
            const next = [...prev];
            next[i] = 'error';
            return next;
          });
          addToast('error', `Extraction failed for ${file.name}: ${message}`);
          results[i] = { status: 'rejected', reason: e };
        }
      }
    };

    const workers = Array.from({ length: Math.min(concurrencyLimit, uploadedFiles.length) }, () => processNext());
    await Promise.all(workers);

    const perFileResults: SingleFileExtractionResult[] = [];
    results.forEach((res) => {
      if (res && res.status === 'fulfilled' && res.value.text.trim()) {
        const item: SingleFileExtractionResult = {
          fileId: res.value.fileId,
          fileName: res.value.fileName,
          text: res.value.text.trim(),
          sourceUrls: [],
        };
        perFileResults.push(item);
      }
    });

    if (perFileResults.length > 0) {
      setExtractedResults(perFileResults);
      setCurrentFileIndex(0);
      setStatus(AppStatus.SUCCESS);
      if (isMobile) {
        setMobileOutputViewMode('text');
        setMobileTextSubTab('output');
        setMobileNavTab('text');
      }
      void Promise.allSettled(
        perFileResults.map((item) => saveResultToDB(item.fileId!, item))
      ).catch((err) => console.error('Failed to save results to DB:', err));
    } else {
      setExtractErrorMsg(firstErrorMessage || 'Extraction failed. Please try again.');
      setStatus(AppStatus.ERROR);
    }
  };

  const handleUpdateResult = useCallback(
    (idx: number, updated: Partial<SingleFileExtractionResult>) => {
      setExtractedResults((prev) => {
        const next = prev.map((item, i) => (i === idx ? { ...item, ...updated } : item));
        const target = next[idx];
        if (target) {
          const key = target.fileId || '__manual__';
          void saveResultToDB(key, target).catch((err) => console.error('Failed to update result in DB:', err));
        }
        return next;
      });
    },
    []
  );

  const handleManualInputSuccess = (text: string, sourceUrls: string[] = []) => {
    const manualResult: SingleFileExtractionResult = {
      fileId: '__manual__',
      fileName: activeTab === 'mic' ? 'Microphone' : activeTab === 'youtube' ? 'YouTube' : 'Text Input',
      text,
      sourceUrls,
    };
    setExtractedResults([manualResult]);
    setCurrentFileIndex(0);
    setStatus(AppStatus.SUCCESS);
    if (isMobile) {
      setMobileOutputViewMode('text');
      setMobileTextSubTab('output');
      setMobileNavTab('text');
    }
    void saveResultToDB('__manual__', manualResult).catch((err) =>
      console.error('Failed to save manual result to DB:', err)
    );
  };

  const effectiveHost1Name = host1Name.trim() || 'Алекс';
  const effectiveHost2Name = host2Name.trim() || 'София';

  const handleGeneratePodcastScript = async (styleOverride?: PodcastStyleId, fidelityOverride?: PodcastFidelityId) => {
    if (!currentResult?.text) return;
    setIsGeneratingScript(true);
    setPodcastError(null);
    try {
      const styleToUse = styleOverride || podcastStyle;
      const fidelityToUse = fidelityOverride || podcastFidelity;
      const script = await generatePodcastScript(
        currentResult.text,
        podcastLanguage,
        effectiveHost1Name,
        effectiveHost2Name,
        styleToUse,
        fidelityToUse
      );
      handleUpdateResult(activeResultIndex, { podcastScript: script, audioUrl: null });
      addToast('success', 'Script Generated');
    } catch (e) {
      console.error(e);
      const msg = (e as any)?.message || 'Script Generation Failed';
      setPodcastError(msg);
      addToast('error', msg);
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const syncPodcastTrainingMode = useCallback((enabled: boolean) => {
    if (enabled) {
      setPodcastFidelity('training');
      setPodcastStyle('training');
    } else {
      setPodcastFidelity((prev) => (prev === 'training' ? 'balanced' : prev));
      setPodcastStyle((prev) => (prev === 'training' ? 'standard' : prev));
    }
  }, []);

  const handleToggleTrainingMode = useCallback(() => {
    setOcrSettings((prev) => {
      const nextEnabled = !prev.trainingMode;
      syncPodcastTrainingMode(nextEnabled);
      return { ...prev, trainingMode: nextEnabled };
    });
  }, [syncPodcastTrainingMode]);

  const handleOcrSettingsChange = useCallback(
    (nextSettings: OcrSettings) => {
      if (Boolean(nextSettings.trainingMode) !== Boolean(ocrSettings.trainingMode)) {
        syncPodcastTrainingMode(Boolean(nextSettings.trainingMode));
      }
      setOcrSettings(nextSettings);
    },
    [ocrSettings.trainingMode, syncPodcastTrainingMode]
  );

  const handleGeneratePodcastAudio = async () => {
    if (!currentResult?.podcastScript) return;
    setIsGeneratingAudio(true);
    setPodcastError(null);
    try {
      const url = await generatePodcastAudio(
        currentResult.podcastScript,
        host1Voice,
        host2Voice,
        effectiveHost1Name,
        effectiveHost2Name,
        podcastStyle,
        podcastLanguage,
        podcastFidelity
      );
      handleUpdateResult(activeResultIndex, { audioUrl: url });
      addToast('success', 'Audio Generated');
    } catch (e) {
      console.error(e);
      const msg = (e as any)?.message || 'Audio Generation Failed';
      setPodcastError(msg);
      addToast('error', msg);
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  const handleTranslate = async (targetLanguage: Language) => {
    if (!currentResult?.text) return;
    setIsTranslating(true);
    try {
      const translated = await translateText(currentResult.text, targetLanguage);
      handleUpdateResult(activeResultIndex, { translatedText: translated });
      setIsShowingTranslated(true);
      setTranslatedLanguage(targetLanguage);
      addToast('success', `Translated to ${targetLanguage}`);
    } catch (e) {
      addToast('error', 'Translation failed');
    } finally {
      setIsTranslating(false);
    }
  };

  const handleGenerateTts = async () => {
    if (!currentResult) return;
    const textToSpeak = isShowingTranslated && currentResult.translatedText ? currentResult.translatedText : currentResult.text;
    if (!textToSpeak) return;

    const hasCyrillic = /[а-яА-ЯёЁ]/.test(textToSpeak);
    const hasLatin = /[a-zA-Z]{2,}/.test(textToSpeak);
    const languageHint = isShowingTranslated
      ? translatedLanguage
      : hasCyrillic && hasLatin
      ? 'Bilingual'
      : interfaceLanguage;

    setIsGeneratingTts(true);
    try {
      const audioUrl = await generateSpeech(textToSpeak, ttsVoice, languageHint);
      handleUpdateResult(activeResultIndex, { ttsAudioUrl: audioUrl });
      addToast('success', 'Speech generated successfully!');
    } catch (e) {
      addToast('error', 'Speech generation failed');
    } finally {
      setIsGeneratingTts(false);
    }
  };

  const handleToggleOriginal = () => {
    setIsShowingTranslated(!isShowingTranslated);
  };

  const resetApp = () => {
    setUploadedFiles((prev) => {
      prev.forEach((f) => {
        if (f.previewUrl?.startsWith('blob:')) {
          URL.revokeObjectURL(f.previewUrl);
        }
      });
      return [];
    });
    setExtractedResults([]);
    setFileProcessingStatus([]);
    setStatus(AppStatus.IDLE);
    setCurrentFileIndex(0);
    setErrorMsg(null);
    setExtractErrorMsg(null);
    setSafetyBlockedError(false);
    setIsGeneratingAudio(false);
    setIsGeneratingScript(false);
    setIsShowingTranslated(false);
    setShowOcrSettings(false);
    setIsCameraOpen(false);
    setShowAiLabModal(false);
    setShowEmailHandlingModal(false);
    setShowLiveModal(false);
    setShowHelpModal(false);
    setTranscribedText('');
    setTextInputContent('');
    setActiveTab('files');
    setMobileNavTab('files');
    setMobileFilesSubView('list');
    setMobileOutputViewMode('text');
    setShowMobileMenu(false);
    setShowMobileMoreSheet(false);
    void clearDB().catch((err) => console.error('Failed to clear DB:', err));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRemoveFile = (index: number) => {
    const removed = uploadedFiles[index];
    if (removed) {
      if (removed.previewUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(removed.previewUrl);
      }
      void removeFileFromDB(removed.id).catch((err) => console.error('Failed to remove file from DB:', err));
      setExtractedResults((prev) => prev.filter((r) => r.fileId !== removed.id));
    }
    setUploadedFiles((prev) => {
      const newFiles = prev.filter((_, i) => i !== index);
      if (newFiles.length === 0) {
        setCurrentFileIndex(0);
      } else if (currentFileIndex >= newFiles.length) {
        setCurrentFileIndex(newFiles.length - 1);
      } else if (index < currentFileIndex) {
        setCurrentFileIndex(currentFileIndex - 1);
      }
      return newFiles;
    });
    setFileProcessingStatus((prev) => prev.filter((_, i) => i !== index));
  };

  const handleNavigateFile = (direction: 'prev' | 'next') => {
    const totalCount = extractedResults.length > 0 ? extractedResults.length : uploadedFiles.length;
    if (direction === 'prev' && currentFileIndex > 0) {
      setCurrentFileIndex(currentFileIndex - 1);
    } else if (direction === 'next' && currentFileIndex < totalCount - 1) {
      setCurrentFileIndex(currentFileIndex + 1);
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(PALETTE_STORAGE_KEY, studioPalette);
    } catch {
      // ignore storage errors
    }
    document.documentElement.dataset.palette = studioPalette;
  }, [studioPalette]);

  const activeSection = isMobile
    ? mobileNavTab === 'mic'
      ? 'mic'
      : mobileNavTab === 'podcast'
      ? 'podcast'
      : mobileNavTab === 'chat'
      ? 'chat'
      : mobileNavTab === 'text'
      ? mobileTextSubTab === 'output' && extractedResults.length > 0
        ? mobileOutputViewMode === 'script'
          ? 'podcast'
          : mobileOutputViewMode === 'chat'
          ? 'chat'
          : 'text'
        : 'text'
      : mobileNavTab === 'youtube'
      ? 'podcast'
      : 'files'
    : activeTab === 'mic'
    ? 'mic'
    : activeTab === 'text'
    ? 'text'
    : activeTab === 'youtube'
    ? 'podcast'
    : 'files';

  const headerIconBtn =
    'h-8 w-8 rounded-[8px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)] transition-colors duration-150';

  const deviceToggle = (
    <div
      role="group"
      aria-label="Layout mode"
      className="inline-flex items-center p-0.5 rounded-full bg-[var(--bg-raised)] border border-[var(--border-hairline)] flex-shrink-0"
    >
      <button
        type="button"
        onClick={() => setDevicePreference('desktop')}
        aria-pressed={!isMobile}
        className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 min-h-[28px] rounded-full text-[11px] font-medium transition-all duration-150 whitespace-nowrap ${
          !isMobile
            ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-card)]'
            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
        }`}
        title="Desktop UI"
      >
        <Monitor className="w-3.5 h-3.5 flex-shrink-0" />
        <span>Desktop</span>
      </button>
      <button
        type="button"
        onClick={() => setDevicePreference('mobile')}
        aria-pressed={isMobile}
        className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 min-h-[28px] rounded-full text-[11px] font-medium transition-all duration-150 whitespace-nowrap ${
          isMobile
            ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-card)]'
            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
        }`}
        title="Mobile UI"
      >
        <Smartphone className="w-3.5 h-3.5 flex-shrink-0" />
        <span>Mobile</span>
      </button>
    </div>
  );

  const renderFilesInputBody = () => (
    <>
      <div className={`${isMobile && uploadedFiles.length === 0 ? 'flex-none' : 'flex-1 min-h-0'} flex flex-col gap-2`}>
        {uploadedFiles.length === 0 ? (
          <FileUploader
            onFileSelect={handleFileSelect}
            uploadedFileCount={0}
            onCameraOpen={() => setIsCameraOpen(true)}
            language={interfaceLanguage}
            smartDescriptionEnabled={smartDescriptionEnabled}
            onToggleSmartDescription={() => setSmartDescriptionEnabled(!smartDescriptionEnabled)}
            imageDescriptionDepth={imageDescriptionDepth}
            onChangeImageDescriptionDepth={setImageDescriptionDepth}
            trainingModeEnabled={Boolean(ocrSettings.trainingMode)}
            onToggleTrainingMode={handleToggleTrainingMode}
          />
        ) : (
          <div className="space-y-2">
            {uploadedFiles.map((f, i) => (
              <UploadedFileCard
                key={f.id}
                fileData={f}
                index={i}
                isActive={i === currentFileIndex}
                onSelect={setCurrentFileIndex}
                onRemove={handleRemoveFile}
                isProcessed={fileProcessingStatus[i] === 'success'}
                isProcessing={fileProcessingStatus[i] === 'processing'}
                hasError={fileProcessingStatus[i] === 'error'}
              />
            ))}
          </div>
        )}
      </div>

      {uploadedFiles.length > 0 && (
        <div className="pt-4 mt-auto border-t border-[var(--border-hairline)] space-y-3">
          <div className="flex items-center gap-2">
            <input
              ref={addFileInputRef}
              type="file"
              className="hidden"
              accept="image/*,.pdf,.txt,.docx,.pptx,.heic,.heif,application/vnd.openxmlformats-officedocument.presentationml.presentation"
              multiple
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  handleFileSelect(Array.from(e.target.files));
                  e.target.value = '';
                }
              }}
            />
            <button
              type="button"
              onClick={() => addFileInputRef.current?.click()}
              className={`flex-1 ${isMobile ? 'min-h-[44px]' : 'py-2'} px-2.5 rounded-[8px] bg-[var(--bg-raised)] hover:bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center justify-center gap-1.5 transition-colors duration-150 min-w-0`}
            >
              <Upload className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">{t.addPhoto}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsCameraOpen(true)}
              className={`flex-1 ${isMobile ? 'min-h-[44px]' : 'py-2'} px-2.5 rounded-[8px] bg-[var(--bg-raised)] hover:bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center justify-center gap-1.5 transition-colors duration-150 min-w-0`}
            >
              <Camera className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">{t.takePhoto}</span>
            </button>
            <button
              type="button"
              onClick={resetApp}
              className={`${isMobile ? 'min-w-[44px] min-h-[44px]' : 'p-2'} flex items-center justify-center rounded-[8px] bg-[var(--bg-raised)] hover:bg-red-500/12 border border-[var(--border-hairline)] text-[var(--text-subtle)] hover:text-red-500 transition-colors duration-150 flex-shrink-0`}
              title={t.clearAll}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              role="switch"
              aria-checked={smartDescriptionEnabled}
              onClick={() => setSmartDescriptionEnabled(!smartDescriptionEnabled)}
              className={`w-full px-3 ${isMobile ? 'min-h-[44px] py-2.5' : 'py-2.5'} rounded-[8px] flex items-center justify-between bg-[var(--bg-raised)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] transition-colors duration-150 text-left`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <ScanText
                  className="w-4 h-4 flex-shrink-0 transition-colors"
                  style={{ color: smartDescriptionEnabled ? 'var(--accent-files)' : 'var(--text-subtle)' }}
                />
                <span className="font-medium text-[var(--text-primary)] text-xs truncate">{t.smartDescription}</span>
              </div>
              <div
                className="relative w-9 h-5 rounded-full transition-colors duration-150 flex-shrink-0"
                style={{
                  backgroundColor: smartDescriptionEnabled ? 'var(--accent-files-solid)' : 'var(--border-strong)',
                }}
              >
                <div
                  className={`absolute top-0.5 left-0.5 bg-white w-4 h-4 rounded-full shadow-sm transition-transform duration-150 ${
                    smartDescriptionEnabled ? 'translate-x-4' : ''
                  }`}
                />
              </div>
            </button>

            <ImageDepthControl
              value={imageDescriptionDepth}
              onChange={setImageDescriptionDepth}
              disabled={!smartDescriptionEnabled}
            />

            <button
              type="button"
              role="switch"
              aria-checked={Boolean(ocrSettings.trainingMode)}
              onClick={handleToggleTrainingMode}
              title={t.trainingModeDesc}
              className={`w-full px-3 ${isMobile ? 'min-h-[44px] py-2.5' : 'py-2'} rounded-[8px] flex items-center justify-between bg-[var(--bg-raised)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] transition-colors duration-150 text-left`}
              style={
                ocrSettings.trainingMode
                  ? { borderColor: 'var(--accent-podcast)', backgroundColor: 'var(--accent-podcast-tint)' }
                  : undefined
              }
            >
              <div className="flex items-center gap-2 min-w-0 pr-2">
                <GraduationCap
                  className="w-4 h-4 flex-shrink-0 transition-colors"
                  style={{ color: ocrSettings.trainingMode ? 'var(--accent-podcast)' : 'var(--text-subtle)' }}
                />
                <span className="font-medium text-[var(--text-primary)] text-xs truncate">{t.trainingMode}</span>
              </div>
              <div
                className="relative w-9 h-5 rounded-full transition-colors duration-150 flex-shrink-0"
                style={{
                  backgroundColor: ocrSettings.trainingMode ? 'var(--accent-podcast-solid)' : 'var(--border-strong)',
                }}
              >
                <div
                  className={`absolute top-0.5 left-0.5 bg-white w-4 h-4 rounded-full shadow-sm transition-transform duration-150 ${
                    ocrSettings.trainingMode ? 'translate-x-4' : ''
                  }`}
                />
              </div>
            </button>
          </div>

          {extractErrorMsg && !safetyBlockedError && (
            <div className="p-3 rounded-[10px] bg-red-500/10 border border-red-500/25 space-y-1.5">
              <p className="text-xs text-red-500 leading-relaxed wrap-anywhere">
                {extractErrorMsg}
              </p>
            </div>
          )}

          {safetyBlockedError && isSafetyOn && (
            <div className="p-3 rounded-[10px] border space-y-2" style={{ backgroundColor: 'var(--accent-files-tint)', borderColor: 'rgba(242,169,59,0.35)' }}>
              <p className="text-xs leading-relaxed wrap-anywhere" style={{ color: 'var(--accent-files)' }}>
                {interfaceLanguage === 'Russian'
                  ? 'Фильтр безопасности заблокировал содержимое. Отключите его и повторите попытку.'
                  : 'Content was blocked by Safety Filters. Disable Safety Mode to retry.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsSafetyOn(false);
                  setSafetyMode(true);
                  setSafetyBlockedError(false);
                  setTimeout(() => {
                    handleExtract();
                  }, 50);
                }}
                className={`w-full ${isMobile ? 'min-h-[44px] py-2' : 'py-1.5'} px-3 rounded-[8px] text-[#121110] text-xs font-semibold transition-opacity hover:opacity-90`}
                style={{ backgroundColor: 'var(--accent-files-solid)' }}
              >
                {interfaceLanguage === 'Russian' ? 'Отключить фильтр и повторить' : 'Disable Safety Mode & Retry'}
              </button>
            </div>
          )}

          <Button
            onClick={handleExtract}
            isLoading={status === AppStatus.PROCESSING}
            variant="primary"
            className={`w-full ${isMobile ? 'min-h-[44px]' : 'py-2.5'} text-sm`}
            icon={ocrSettings.trainingMode ? <GraduationCap className="w-4 h-4" /> : <ScanText className="w-4 h-4" />}
          >
            {ocrSettings.trainingMode
              ? t.extractTraining
              : uploadedFiles.some((f) => f.type.startsWith('image/')) && smartDescriptionEnabled
              ? t.analyzeImage
              : t.extractText}
          </Button>
        </div>
      )}
    </>
  );

  const renderExtractionWorkspace = (controlledMode?: ContentViewMode, onModeChange?: (mode: ContentViewMode) => void) => (
    <ExtractionResult
      currentResult={currentResult}
      controlledViewMode={controlledMode}
      onViewModeChange={onModeChange}
      controlledToolsOpen={isMobile ? mobileToolsOpen : undefined}
      onToolsOpenChange={isMobile ? setMobileToolsOpen : undefined}
      onGeneratePodcastScript={handleGeneratePodcastScript}
      onGeneratePodcastAudio={handleGeneratePodcastAudio}
      isGeneratingScript={isGeneratingScript}
      isGeneratingAudio={isGeneratingAudio}
      podcastError={podcastError}
      onClearPodcastError={() => setPodcastError(null)}
      language={interfaceLanguage}
      host1Voice={host1Voice}
      host2Voice={host2Voice}
      setHost1Voice={setHost1Voice}
      setHost2Voice={setHost2Voice}
      host1Name={host1Name}
      host2Name={host2Name}
      setHost1Name={setHost1Name}
      setHost2Name={setHost2Name}
      podcastLanguage={podcastLanguage}
      onSetPodcastLanguage={setPodcastLanguage}
      podcastStyle={podcastStyle}
      onSetPodcastStyle={setPodcastStyle}
      podcastFidelity={podcastFidelity}
      onSetPodcastFidelity={setPodcastFidelity}
      currentFileIndex={activeResultIndex}
      totalFiles={extractedResults.length}
      onNavigateFile={handleNavigateFile}
      allExtractedResults={extractedResults}
      onUpdateResult={handleUpdateResult}
      onTranslate={handleTranslate}
      isTranslating={isTranslating}
      isShowingTranslated={isShowingTranslated}
      onToggleOriginal={handleToggleOriginal}
      isGeneratingTts={isGeneratingTts}
      ttsVoice={ttsVoice}
      setTtsVoice={setTtsVoice}
      onGenerateTts={handleGenerateTts}
      ttsAudioUrl={currentResult?.ttsAudioUrl}
      customVoices={customVoices}
    />
  );

  const renderMobileNoContentPrompt = (sectionTitle: string) => (
    <div
      data-section={sectionTitle === 'podcast' ? 'podcast' : 'chat'}
      className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-4 animate-tab-enter"
    >
      <div
        className="w-12 h-12 rounded-[14px] border border-[var(--border-hairline)] flex items-center justify-center shadow-[var(--shadow-card)]"
        style={{
          backgroundColor: sectionTitle === 'podcast' ? 'var(--accent-podcast-tint)' : 'var(--accent-chat-tint)',
          color: sectionTitle === 'podcast' ? 'var(--accent-podcast)' : 'var(--accent-chat)',
        }}
      >
        {sectionTitle === 'podcast' ? <Headphones className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
      </div>
      <div className="space-y-1.5 max-w-xs">
        <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
          {interfaceLanguage === 'Russian' ? 'Сначала добавьте материал' : 'Add content first'}
        </h3>
        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
          {interfaceLanguage === 'Russian'
            ? 'Загрузите файл, запишите голос или вставьте текст, чтобы открыть этот раздел.'
            : 'Upload a file, record audio, or paste text to use this workspace.'}
        </p>
      </div>
      <div className="flex flex-col w-full max-w-xs gap-2">
        <Button onClick={() => setMobileNavTab('files')} className="w-full min-h-[44px]" icon={<FileIcon className="w-4 h-4" />}>
          {t.tabFiles}
        </Button>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={() => setMobileNavTab('mic')} className="min-h-[44px]" icon={<Mic className="w-4 h-4" />}>
            {t.tabMic}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setMobileTextSubTab('input');
              setMobileNavTab('text');
            }}
            className="min-h-[44px]"
            icon={<FileText className="w-4 h-4" />}
          >
            {t.tabText}
          </Button>
        </div>
      </div>
    </div>
  );

  const appShell = (
    <div
      data-section={activeSection}
      data-palette={studioPalette}
      className={`w-full h-[100dvh] overflow-hidden flex flex-col bg-[var(--bg-base)] studio-atmosphere text-[var(--text-primary)] transition-colors duration-300 font-sans relative ${
        isMobile ? 'mobile-ui max-w-[430px] mx-auto' : ''
      } ${
        isDesktopPreview ? 'border-x border-[var(--border-strong)] shadow-[var(--shadow-raised)]' : ''
      }`}
      style={{
        height: isMobile ? 'var(--app-dvh, 100dvh)' : '100dvh',
        ...(isDesktopPreview ? { transform: 'translate3d(0, 0, 0)' } : {}),
        ...(!isDesktopPreview && isMobile
          ? {
              paddingLeft: 'env(safe-area-inset-left, 0px)',
              paddingRight: 'env(safe-area-inset-right, 0px)',
            }
          : {}),
      }}
    >
      <AmbientStudioBackdrop activeSection={activeSection} />
      <div className="studio-grain" aria-hidden="true" />
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      {isCameraOpen && (
        <CameraCaptureModal
          onCapture={(f) => {
            handleFileSelect([f]);
            setIsCameraOpen(false);
          }}
          onClose={() => setIsCameraOpen(false)}
        />
      )}
      <AiLabModal
        isOpen={showAiLabModal}
        onClose={() => setShowAiLabModal(false)}
        initialTab={aiLabInitialTab}
        language={interfaceLanguage}
        addToast={addToast}
        customVoices={customVoices}
        onAddCustomVoice={(v) => setCustomVoices((prev) => [...prev, v])}
        onRemoveCustomVoice={(id) => setCustomVoices((prev) => prev.filter((v) => v.id !== id))}
      />
      <EmailHandlingModal
        isOpen={showEmailHandlingModal}
        onClose={() => setShowEmailHandlingModal(false)}
        language={interfaceLanguage}
        addToast={addToast}
      />
      <HelpModal isOpen={showHelpModal} onClose={() => setShowHelpModal(false)} language={interfaceLanguage} />
      <GeminiLiveModal isOpen={showLiveModal} onClose={() => setShowLiveModal(false)} />

      {isMobile ? (
        <>
          {/* Compact Mobile Header (48-56px + safe-area top) */}
          <header
            className="min-h-[52px] px-3 flex items-center justify-between gap-2 studio-sticky-bar border-b border-[var(--border-hairline)] sticky top-0 z-40 shrink-0"
            style={!isDesktopPreview ? { paddingTop: 'env(safe-area-inset-top, 0px)' } : undefined}
          >
            <button
              type="button"
              onClick={resetApp}
              className="flex items-center gap-2 text-left min-w-0 flex-1 min-h-[44px]"
            >
              <AppLogo size={22} />
              <span className="font-display font-semibold tracking-tight text-[var(--text-primary)] truncate" style={{ fontSize: 'var(--text-fluid-title)' }}>
                {t.title}
              </span>
            </button>

            <div className="flex items-center gap-1.5 flex-shrink-0">
              {deviceToggle}
              <button
                type="button"
                onClick={() => setShowMobileMenu(true)}
                className="min-w-[44px] min-h-[44px] rounded-[8px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)] transition-colors"
                aria-label="Menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </header>

          {/* Mobile Single-Column Content Area */}
          <main
            className={`flex-1 min-h-0 flex flex-col overflow-hidden bg-transparent ${
              isKeyboardOpen
                ? 'pb-1'
                : activeMiniAudioUrl && !miniPlayerDismissed && mobileNavTab !== 'podcast'
                ? 'pb-[calc(148px+env(safe-area-inset-bottom,0px))]'
                : 'pb-[calc(82px+env(safe-area-inset-bottom,0px))]'
            }`}
          >
            {mobileNavTab === 'files' && (
              <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                {showOcrSettings ? (
                  <div className="flex-1 min-h-0 p-3 flex flex-col overflow-hidden">
                    <OcrSettingsPanel
                      settings={ocrSettings}
                      onSettingsChange={handleOcrSettingsChange}
                      language={interfaceLanguage}
                      onClose={() => setShowOcrSettings(false)}
                    />
                  </div>
                ) : (
                  <>
                    {/* Mobile Files sub-bar: Upload/Files vs Preview vs OCR Settings / Extracted */}
                    <div className="px-3 py-2 border-b border-[var(--border-hairline)] flex items-center justify-between gap-2 studio-panel-glass flex-shrink-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <button
                          type="button"
                          onClick={() => setMobileFilesSubView('list')}
                          className={`px-3 min-h-[36px] rounded-full text-xs font-medium transition-all duration-150 ${
                            mobileFilesSubView === 'list'
                              ? 'text-[#121110] font-semibold shadow-sm'
                              : 'bg-[var(--bg-raised)] text-[var(--text-muted)] border border-[var(--border-hairline)]'
                          }`}
                          style={mobileFilesSubView === 'list' ? { backgroundColor: 'var(--accent-files-solid)' } : undefined}
                        >
                          {t.tabFiles} {uploadedFiles.length > 0 ? `(${uploadedFiles.length})` : ''}
                        </button>
                        {uploadedFiles.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setMobileFilesSubView('preview')}
                            className={`px-3 min-h-[36px] rounded-full text-xs font-medium inline-flex items-center gap-1.5 transition-all duration-150 ${
                              mobileFilesSubView === 'preview'
                                ? 'text-[#121110] font-semibold shadow-sm'
                                : 'bg-[var(--bg-raised)] text-[var(--text-muted)] border border-[var(--border-hairline)]'
                            }`}
                            style={mobileFilesSubView === 'preview' ? { backgroundColor: 'var(--accent-files-solid)' } : undefined}
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{interfaceLanguage === 'Russian' ? 'Просмотр' : 'Preview'}</span>
                          </button>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowOcrSettings(true)}
                        className="min-w-[40px] min-h-[36px] px-2.5 rounded-full bg-[var(--bg-raised)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5"
                        title={t.ocrSettingsTitle}
                      >
                        <Settings className="w-3.5 h-3.5" style={{ color: 'var(--accent-files)' }} />
                        <span>OCR</span>
                      </button>
                    </div>

                    {mobileFilesSubView === 'preview' && uploadedFiles.length > 0 ? (
                      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                        <PdfViewer
                          fileData={uploadedFiles[currentFileIndex]}
                          onClear={() => {
                            handleRemoveFile(currentFileIndex);
                            if (uploadedFiles.length <= 1) setMobileFilesSubView('list');
                          }}
                          currentFileIndex={currentFileIndex}
                          totalFiles={uploadedFiles.length}
                          onNavigateFile={handleNavigateFile}
                          language={interfaceLanguage}
                        />
                      </div>
                    ) : (
                      <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-3.5 flex flex-col gap-3">
                        {extractedResults.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setMobileOutputViewMode('text');
                              setMobileTextSubTab('output');
                              setMobileNavTab('text');
                            }}
                            className="w-full min-h-[44px] px-3.5 py-2 rounded-[10px] border text-xs font-semibold flex items-center justify-between gap-2 flex-shrink-0 transition-opacity hover:opacity-90"
                            style={{
                              backgroundColor: 'var(--accent-text-tint)',
                              borderColor: 'rgba(91,181,242,0.35)',
                              color: 'var(--accent-text)',
                            }}
                          >
                            <span className="truncate">
                              {interfaceLanguage === 'Russian'
                                ? `Открыть извлечённый текст (${extractedResults.length})`
                                : `View Extracted Text (${extractedResults.length})`}
                            </span>
                            <FileText className="w-4 h-4 flex-shrink-0" />
                          </button>
                        )}
                        {renderFilesInputBody()}
                        {uploadedFiles.length === 0 && (
                          <div className="pt-2 pb-1">
                            <StudioBentoGrid
                              language={interfaceLanguage}
                              onCameraOpen={() => setIsCameraOpen(true)}
                              onSelectMic={() => setMobileNavTab('mic')}
                              onSelectText={() => {
                                setMobileTextSubTab('input');
                                setMobileNavTab('text');
                              }}
                              onSelectYoutube={() => setMobileNavTab('youtube')}
                              onOpenAiLab={(tab) => {
                                setAiLabInitialTab(tab);
                                setShowAiLabModal(true);
                              }}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {mobileNavTab === 'mic' && (
              <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-4 flex flex-col">
                <MicrophoneInputCard
                  onTranscribedText={(text) => {
                    setTranscribedText(text);
                    handleManualInputSuccess(text);
                  }}
                  onTranscriptionError={setErrorMsg}
                  onClearMainInput={() => {
                    setExtractedResults([]);
                    setStatus(AppStatus.IDLE);
                  }}
                  isTranscribing={status === AppStatus.PROCESSING}
                  isProcessingOverall={status === AppStatus.PROCESSING}
                  currentTranscribedText={transcribedText}
                  language={interfaceLanguage}
                />
              </div>
            )}

            {mobileNavTab === 'text' && (
              <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                {extractedResults.length > 0 && (
                  <div className="px-3 py-1.5 border-b border-[var(--border-hairline)] studio-panel-glass flex items-center gap-1.5 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => setMobileTextSubTab('output')}
                      className={`flex-1 min-h-[36px] px-3 rounded-full text-xs font-medium transition-all duration-150 ${
                        mobileTextSubTab === 'output'
                          ? 'text-[#121110] font-semibold shadow-sm'
                          : 'bg-[var(--bg-raised)] text-[var(--text-muted)] border border-[var(--border-hairline)]'
                      }`}
                      style={mobileTextSubTab === 'output' ? { backgroundColor: 'var(--accent-text-solid)' } : undefined}
                    >
                      {t.sourceText}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMobileTextSubTab('input')}
                      className={`flex-1 min-h-[36px] px-3 rounded-full text-xs font-medium transition-all duration-150 ${
                        mobileTextSubTab === 'input'
                          ? 'text-[#121110] font-semibold shadow-sm'
                          : 'bg-[var(--bg-raised)] text-[var(--text-muted)] border border-[var(--border-hairline)]'
                      }`}
                      style={mobileTextSubTab === 'input' ? { backgroundColor: 'var(--accent-text-solid)' } : undefined}
                    >
                      {t.tabText}
                    </button>
                  </div>
                )}

                {extractedResults.length > 0 && mobileTextSubTab === 'output' ? (
                  renderExtractionWorkspace(mobileOutputViewMode, (m) => {
                    setMobileOutputViewMode(m);
                    if (m === 'script') setMobileNavTab('podcast');
                    else if (m === 'chat') setMobileNavTab('chat');
                  })
                ) : (
                  <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-4 flex flex-col">
                    <TextInputCard
                      onProcessText={(text) => {
                        setTextInputContent(text);
                        handleManualInputSuccess(text);
                      }}
                      onTextProcessingError={setErrorMsg}
                      onClearMainInput={() => {
                        setExtractedResults([]);
                        setStatus(AppStatus.IDLE);
                      }}
                      isProcessingOverall={status === AppStatus.PROCESSING}
                      currentTextInput={textInputContent}
                      language={interfaceLanguage}
                    />
                  </div>
                )}
              </div>
            )}

            {mobileNavTab === 'podcast' && (
              extractedResults.length > 0
                ? renderExtractionWorkspace('script', (m) => {
                    setMobileOutputViewMode(m);
                    if (m === 'chat') setMobileNavTab('chat');
                    else if (m !== 'script') setMobileNavTab('text');
                  })
                : renderMobileNoContentPrompt('podcast')
            )}

            {mobileNavTab === 'chat' && (
              extractedResults.length > 0
                ? renderExtractionWorkspace('chat', (m) => {
                    setMobileOutputViewMode(m);
                    if (m === 'script') setMobileNavTab('podcast');
                    else if (m !== 'chat') setMobileNavTab('text');
                  })
                : renderMobileNoContentPrompt('chat')
            )}

            {mobileNavTab === 'youtube' && (
              <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-4 flex flex-col gap-4">
                <div>
                  <h3 className="font-display text-base font-semibold text-[var(--text-primary)] flex items-center gap-2">
                    <Youtube className="w-4 h-4" style={{ color: 'var(--accent-podcast)' }} />
                    <span>{t.ytTitle}</span>
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">{t.ytDesc}</p>
                </div>
                <YouTubeInput
                  onExtract={(text, urls) => handleManualInputSuccess(text, urls)}
                  onError={setErrorMsg}
                  onClearMainInput={() => {
                    setExtractedResults([]);
                    setStatus(AppStatus.IDLE);
                  }}
                  isProcessingOverall={status === AppStatus.PROCESSING}
                  language={interfaceLanguage}
                />
              </div>
            )}
          </main>

          {/* Persistent Floating Glassmorphic Audio Mini-Player (Mobile) */}
          {!isKeyboardOpen && activeMiniAudioUrl && !miniPlayerDismissed && mobileNavTab !== 'podcast' && (
            <div
              className="fixed left-3 right-3 z-30 pointer-events-auto"
              style={{
                bottom: !isDesktopPreview
                  ? 'calc(76px + env(safe-area-inset-bottom, 0px))'
                  : '76px',
              }}
            >
              <MiniPlayerBar
                audioUrl={activeMiniAudioUrl}
                kind={activeMiniAudioKind}
                host1Name={effectiveHost1Name}
                host2Name={effectiveHost2Name}
                fileName={currentResult?.fileName}
                language={interfaceLanguage}
                isMobile={true}
                onOpenStudio={() => {
                  setMobileOutputViewMode(activeMiniAudioKind === 'podcast' ? 'script' : 'text');
                  setMobileNavTab(activeMiniAudioKind === 'podcast' ? 'podcast' : 'text');
                  if (activeMiniAudioKind === 'tts') setMobileTextSubTab('output');
                }}
                onDismiss={() => setMiniPlayerDismissed(true)}
              />
            </div>
          )}

          {/* Floating Glassmorphic Pill Dock (Per-Section Accents + Animated Pill) */}
          {!isKeyboardOpen && (
            <nav
              aria-label="Mobile navigation"
              className="studio-glass fixed left-2.5 right-2.5 z-40 rounded-[24px] flex items-stretch justify-around px-1.5 py-1"
              style={{
                bottom: !isDesktopPreview ? 'max(10px, env(safe-area-inset-bottom, 10px))' : '10px',
              }}
            >
              {[
                { id: 'files' as const, accent: 'var(--accent-files)', tint: 'var(--accent-files-tint)', icon: <FileIcon className="w-4 h-4" />, label: interfaceLanguage === 'Russian' ? 'Файлы' : 'Files' },
                { id: 'mic' as const, accent: 'var(--accent-mic)', tint: 'var(--accent-mic-tint)', icon: <Mic className="w-4 h-4" />, label: interfaceLanguage === 'Russian' ? 'Микро' : 'Mic' },
                { id: 'text' as const, accent: 'var(--accent-text)', tint: 'var(--accent-text-tint)', icon: <FileText className="w-4 h-4" />, label: interfaceLanguage === 'Russian' ? 'Текст' : 'Text' },
                { id: 'podcast' as const, accent: 'var(--accent-podcast)', tint: 'var(--accent-podcast-tint)', icon: <Headphones className="w-4 h-4" />, label: interfaceLanguage === 'Russian' ? 'Подкаст' : 'Podcast' },
                { id: 'chat' as const, accent: 'var(--accent-chat)', tint: 'var(--accent-chat-tint)', icon: <MessageSquare className="w-4 h-4" />, label: interfaceLanguage === 'Russian' ? 'Чат' : 'Chat' },
              ].map((item) => {
                const active = mobileNavTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setShowOcrSettings(false);
                      setMobileNavTab(item.id);
                      if (item.id === 'text' && extractedResults.length > 0) {
                        setMobileOutputViewMode('text');
                        setMobileTextSubTab('output');
                      } else if (item.id === 'podcast') {
                        setMobileOutputViewMode('script');
                      } else if (item.id === 'chat') {
                        setMobileOutputViewMode('chat');
                      }
                    }}
                    className={`relative flex-1 min-w-[44px] min-h-[52px] px-1 py-1.5 rounded-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors duration-150 ${
                      active
                        ? 'font-semibold'
                        : 'text-[var(--text-subtle)] hover:text-[var(--text-primary)]'
                    }`}
                    style={active ? { color: item.accent } : undefined}
                  >
                    {active && (
                      <motion.span
                        layoutId="mobileDockPill"
                        transition={{ type: 'spring', stiffness: 480, damping: 32 }}
                        className="absolute inset-0 rounded-full -z-10"
                        style={{
                          backgroundColor: item.tint,
                          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.14)',
                        }}
                      />
                    )}
                    <span className="relative z-10">{item.icon}</span>
                    <span className="relative z-10 truncate max-w-full px-0.5">{item.label}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setShowMobileMoreSheet(true)}
                className={`relative flex-1 min-w-[44px] min-h-[52px] px-1 py-1.5 rounded-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-all duration-200 ${
                  mobileNavTab === 'youtube' || showMobileMoreSheet
                    ? 'font-semibold scale-[1.02]'
                    : 'text-[var(--text-subtle)] hover:text-[var(--text-primary)]'
                }`}
                style={
                  mobileNavTab === 'youtube' || showMobileMoreSheet
                    ? { color: 'var(--accent-ailab)', backgroundColor: 'var(--accent-ailab-tint)' }
                    : undefined
                }
              >
                <LayoutGrid className="w-4 h-4" />
                <span className="truncate max-w-full px-0.5">
                  {interfaceLanguage === 'Russian' ? 'Ещё' : 'More'}
                </span>
              </button>
            </nav>
          )}

          {/* Mobile Header Menu Bottom Sheet */}
          <BottomSheet
            isOpen={showMobileMenu}
            onClose={() => setShowMobileMenu(false)}
            title={t.title}
            subtitle={devicePreference === 'auto' ? 'Auto-detected Mobile UI' : 'Mobile UI'}
          >
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    toggleSafetyMode();
                  }}
                  className="min-h-[44px] px-3 py-2 rounded-[10px] border text-xs font-medium flex items-center gap-2 transition-colors"
                  style={
                    isSafetyOn
                      ? { backgroundColor: 'var(--accent-podcast-tint)', borderColor: 'rgba(47,191,143,0.35)', color: 'var(--accent-podcast)' }
                      : { backgroundColor: 'var(--accent-files-tint)', borderColor: 'rgba(242,169,59,0.35)', color: 'var(--accent-files)' }
                  }
                >
                  {isSafetyOn ? <Shield className="w-4 h-4 flex-shrink-0" /> : <ShieldAlert className="w-4 h-4 flex-shrink-0" />}
                  <span className="truncate">{isSafetyOn ? 'Safety: ON' : 'Safety: OFF'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className="min-h-[44px] px-3 py-2 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-raised)] text-xs font-medium text-[var(--text-primary)] flex items-center gap-2"
                >
                  {isDarkMode ? <Sun className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent-files)' }} /> : <Moon className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent-text)' }} />}
                  <span className="truncate">{isDarkMode ? t.lightMode : t.darkMode}</span>
                </button>
              </div>

              <div className="py-1">
                <PalettePicker value={studioPalette} onChange={setStudioPalette} language={interfaceLanguage} fullWidth />
              </div>

              <div className="py-1">
                <LanguageDropdown currentLanguage={interfaceLanguage} onSelectLanguage={setInterfaceLanguage} fullWidth />
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowMobileMenu(false);
                  setShowLiveModal(true);
                }}
                className="w-full min-h-[44px] px-3 py-2 rounded-[10px] bg-[var(--bg-raised)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] flex items-center gap-2.5"
              >
                <Zap className="w-4 h-4" style={{ color: 'var(--accent-podcast)' }} />
                <span>Gemini Live</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowMobileMenu(false);
                  setShowHelpModal(true);
                }}
                className="w-full min-h-[44px] px-3 py-2 rounded-[10px] bg-[var(--bg-raised)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] flex items-center gap-2.5"
              >
                <Info className="w-4 h-4 text-[var(--text-muted)]" />
                <span>{t.help}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowMobileMenu(false);
                  resetApp();
                }}
                className="w-full min-h-[44px] px-3 py-2 rounded-[10px] bg-red-500/10 border border-red-500/25 text-xs font-medium text-red-500 flex items-center gap-2.5"
              >
                <Home className="w-4 h-4" />
                <span>{t.clearAll} / Home</span>
              </button>

              {devicePreference !== 'auto' && (
                <button
                  type="button"
                  onClick={() => {
                    setDevicePreference('auto');
                    setShowMobileMenu(false);
                  }}
                  className="w-full min-h-[44px] px-3 py-2 rounded-[10px] border border-[var(--border-hairline)] text-xs font-mono text-[var(--text-muted)] flex items-center justify-center"
                >
                  Reset Layout Mode to Auto
                </button>
              )}
            </div>
          </BottomSheet>

          {/* Mobile "More" Bottom Sheet (Overflow Sections & Tools) */}
          <BottomSheet
            isOpen={showMobileMoreSheet}
            onClose={() => setShowMobileMoreSheet(false)}
            title={interfaceLanguage === 'Russian' ? 'Дополнительные разделы' : 'More Sections & Tools'}
          >
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowMobileMoreSheet(false);
                    setMobileNavTab('youtube');
                  }}
                  className="min-h-[48px] px-3 py-2.5 rounded-[12px] bg-[var(--bg-raised)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] flex items-center gap-2"
                >
                  <Youtube className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent-podcast)' }} />
                  <span className="truncate">YouTube</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowMobileMoreSheet(false);
                    setMobileNavTab('files');
                    setShowOcrSettings(true);
                  }}
                  className="min-h-[48px] px-3 py-2.5 rounded-[12px] bg-[var(--bg-raised)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] flex items-center gap-2"
                >
                  <Settings className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent-files)' }} />
                  <span className="truncate">{t.ocrSettingsTitle}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowMobileMoreSheet(false);
                    setAiLabInitialTab('image');
                    setShowAiLabModal(true);
                  }}
                  className="min-h-[48px] px-3 py-2.5 rounded-[12px] bg-[var(--bg-raised)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] flex items-center gap-2"
                >
                  <PencilRuler className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent-ailab)' }} />
                  <span className="truncate">AI Lab</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowMobileMoreSheet(false);
                    setAiLabInitialTab('voice');
                    setShowAiLabModal(true);
                  }}
                  className="min-h-[48px] px-3 py-2.5 rounded-[12px] bg-[var(--bg-raised)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] flex items-center gap-2"
                >
                  <MicVocal className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent-ailab)' }} />
                  <span className="truncate">Voice Lab</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowMobileMoreSheet(false);
                    setShowEmailHandlingModal(true);
                  }}
                  className="min-h-[48px] px-3 py-2.5 rounded-[12px] bg-[var(--bg-raised)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] flex items-center gap-2"
                >
                  <Mail className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent-text)' }} />
                  <span className="truncate">Email</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowMobileMoreSheet(false);
                    setShowLiveModal(true);
                  }}
                  className="min-h-[48px] px-3 py-2.5 rounded-[12px] bg-[var(--bg-raised)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] flex items-center gap-2"
                >
                  <Zap className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent-podcast)' }} />
                  <span className="truncate">Gemini Live</span>
                </button>
              </div>

              {extractedResults.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setShowMobileMoreSheet(false);
                    setMobileNavTab('text');
                    setMobileTextSubTab('output');
                    setMobileToolsOpen(true);
                  }}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-[14px] text-[#121110] text-xs font-semibold flex items-center justify-center gap-2 shadow-sm"
                  style={{ backgroundColor: 'var(--accent-text-solid)' }}
                >
                  <LayoutGrid className="w-4 h-4" />
                  <span>{t.moreTools} (Summary, Insights, Compare, Quiz...)</span>
                </button>
              )}
            </div>
          </BottomSheet>
        </>
      ) : (
        <>
          {/* Slim 52px Top Header (Desktop & Tablet) */}
          <header className="h-[52px] px-4 lg:px-6 flex justify-between items-center studio-sticky-bar border-b border-[var(--border-hairline)] sticky top-0 z-50 shrink-0 gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {isTablet && (
                <button
                  type="button"
                  onClick={() => setIsTabletSidebarCollapsed((prev) => !prev)}
                  className={headerIconBtn}
                  title={isTabletSidebarCollapsed ? 'Show sidebar' : 'Hide sidebar'}
                  aria-label={isTabletSidebarCollapsed ? 'Show sidebar' : 'Hide sidebar'}
                >
                  {isTabletSidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
                </button>
              )}
              <button
                type="button"
                onClick={resetApp}
                className="flex items-center gap-2.5 text-left group whitespace-nowrap shrink-0 min-w-0"
              >
                <AppLogo size={24} />
                <span className="font-display text-[15px] font-semibold tracking-tight text-[var(--text-primary)] truncate">
                  {t.title}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {deviceToggle}
              <div className="w-px h-4 bg-[var(--border-hairline)] mx-0.5" />
              <button
                type="button"
                onClick={resetApp}
                className={headerIconBtn}
                title="Home"
              >
                <Home className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={toggleSafetyMode}
                className="h-8 w-8 rounded-[8px] flex items-center justify-center transition-colors duration-150 hover:bg-[var(--bg-raised)]"
                style={{ color: isSafetyOn ? 'var(--accent-podcast)' : 'var(--accent-files)' }}
                title={isSafetyOn ? t.safetyOn : t.safetyOff}
              >
                {isSafetyOn ? <Shield className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setShowLiveModal(true)}
                className={headerIconBtn}
                title="Gemini Live"
              >
                <Zap className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsDarkMode(!isDarkMode)}
                className={headerIconBtn}
                title={isDarkMode ? t.lightMode : t.darkMode}
              >
                {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setShowHelpModal(true)}
                className={headerIconBtn}
                title={t.help}
              >
                <Info className="w-4 h-4" />
              </button>
              <PalettePicker value={studioPalette} onChange={setStudioPalette} language={interfaceLanguage} />
              <div className="w-px h-4 bg-[var(--border-hairline)] mx-1" />
              <LanguageDropdown currentLanguage={interfaceLanguage} onSelectLanguage={setInterfaceLanguage} />
            </div>
          </header>

          {/* Main Workspace Split (Desktop 360px / Tablet 300px collapsible) */}
          <main className="flex-1 min-h-0 flex flex-row p-4 lg:p-6 gap-4 lg:gap-5 max-w-[1680px] mx-auto w-full overflow-hidden">
            {!(isTablet && isTabletSidebarCollapsed) && (
              <aside
                data-section={activeTab === 'mic' ? 'mic' : activeTab === 'text' ? 'text' : activeTab === 'youtube' ? 'podcast' : 'files'}
                className={`${
                  isTablet ? 'w-[300px]' : 'w-[360px]'
                } flex flex-col gap-5 min-w-0 studio-panel-glass border border-[var(--border-hairline)] shadow-[var(--shadow-card)] rounded-[16px] p-4 lg:p-5 relative flex-shrink-0 h-full min-h-0`}
              >
                {/* Underline Segmented Control with Spring Glide Indicator */}
                <div className="flex items-center justify-between gap-0.5 border-b border-[var(--border-hairline)] overflow-x-auto no-scrollbar flex-shrink-0">
                  {[
                    { id: 'files', accent: 'var(--accent-files)', icon: <FileIcon className="w-3 h-3 flex-shrink-0" />, label: isTablet ? (interfaceLanguage === 'Russian' ? 'Файлы' : 'Files') : t.tabFiles },
                    { id: 'mic', accent: 'var(--accent-mic)', icon: <Mic className="w-3 h-3 flex-shrink-0" />, label: isTablet ? (interfaceLanguage === 'Russian' ? 'Микро' : 'Mic') : t.tabMic },
                    { id: 'text', accent: 'var(--accent-text)', icon: <FileText className="w-3 h-3 flex-shrink-0" />, label: isTablet ? (interfaceLanguage === 'Russian' ? 'Текст' : 'Text') : t.tabText },
                    { id: 'youtube', accent: 'var(--accent-podcast)', icon: <Youtube className="w-3 h-3 flex-shrink-0" />, label: 'YT' },
                  ].map((tab) => {
                    const active = activeTab === tab.id && !(tab.id === 'files' && showOcrSettings);
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(tab.id as InputTab);
                          setShowOcrSettings(false);
                        }}
                        className={`relative flex items-center justify-center gap-1 px-1 pb-2.5 pt-1 text-[11px] tracking-tight font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                          active
                            ? 'text-[var(--text-primary)] font-semibold'
                            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                        }`}
                        style={active ? { color: tab.accent } : undefined}
                      >
                        {tab.icon}
                        <span>{tab.label}</span>
                        {active && (
                          <motion.span
                            layoutId="desktopTabIndicator"
                            transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                            className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full"
                            style={{ backgroundColor: tab.accent }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* 2x2 Secondary Tool Tiles */}
                <div className="grid grid-cols-2 gap-2 flex-shrink-0">
                  {activeTab === 'files' && (
                    <button
                      type="button"
                      onClick={() => setShowOcrSettings(!showOcrSettings)}
                      className={`px-3 py-2 rounded-[10px] border text-xs font-medium flex items-center gap-2 transition-all duration-150 ${
                        showOcrSettings
                          ? 'bg-[var(--bg-raised)] text-[var(--text-primary)]'
                          : 'studio-raised-soft hover:bg-[var(--bg-raised)] border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                      style={
                        showOcrSettings
                          ? { borderColor: 'var(--accent-files)', backgroundColor: 'var(--accent-files-tint)' }
                          : undefined
                      }
                    >
                      <Settings className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent-files)' }} />
                      <span className="truncate">{t.ocrSettingsTitle}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setAiLabInitialTab('image');
                      setShowAiLabModal(true);
                    }}
                    className="px-3 py-2 rounded-[10px] studio-raised-soft hover:bg-[var(--bg-raised)] border border-[var(--border-hairline)] flex items-center gap-2 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-all duration-150"
                  >
                    <PencilRuler className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent-ailab)' }} />
                    <span className="truncate">AI Lab</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAiLabInitialTab('voice');
                      setShowAiLabModal(true);
                    }}
                    className="px-3 py-2 rounded-[10px] studio-raised-soft hover:bg-[var(--bg-raised)] border border-[var(--border-hairline)] flex items-center gap-2 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-all duration-150"
                  >
                    <MicVocal className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent-ailab)' }} />
                    <span className="truncate">Voice Lab</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEmailHandlingModal(true)}
                    className={`px-3 py-2 rounded-[10px] studio-raised-soft hover:bg-[var(--bg-raised)] border border-[var(--border-hairline)] flex items-center gap-2 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-all duration-150 ${
                      activeTab !== 'files' ? 'col-span-1' : ''
                    }`}
                  >
                    <Mail className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent-text)' }} />
                    <span className="truncate">Email</span>
                  </button>
                </div>

                {/* Active Input Content */}
                <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar flex flex-col">
                  {activeTab === 'files' && showOcrSettings && (
                    <div className="flex-1 min-h-0 flex flex-col">
                      <OcrSettingsPanel
                        settings={ocrSettings}
                        onSettingsChange={handleOcrSettingsChange}
                        language={interfaceLanguage}
                        onClose={() => setShowOcrSettings(false)}
                      />
                    </div>
                  )}

                  {activeTab === 'files' && !showOcrSettings && renderFilesInputBody()}

                  {activeTab === 'mic' && (
                    <MicrophoneInputCard
                      onTranscribedText={(text) => {
                        setTranscribedText(text);
                        handleManualInputSuccess(text);
                      }}
                      onTranscriptionError={setErrorMsg}
                      onClearMainInput={() => {
                        setExtractedResults([]);
                        setStatus(AppStatus.IDLE);
                      }}
                      isTranscribing={status === AppStatus.PROCESSING}
                      isProcessingOverall={status === AppStatus.PROCESSING}
                      currentTranscribedText={transcribedText}
                      language={interfaceLanguage}
                    />
                  )}

                  {activeTab === 'text' && (
                    <TextInputCard
                      onProcessText={(text) => {
                        setTextInputContent(text);
                        handleManualInputSuccess(text);
                      }}
                      onTextProcessingError={setErrorMsg}
                      onClearMainInput={() => {
                        setExtractedResults([]);
                        setStatus(AppStatus.IDLE);
                      }}
                      isProcessingOverall={status === AppStatus.PROCESSING}
                      currentTextInput={textInputContent}
                      language={interfaceLanguage}
                    />
                  )}

                  {activeTab === 'youtube' && (
                    <div className="flex flex-col h-full gap-4">
                      <div>
                        <h3 className="font-display text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                          <Youtube className="w-4 h-4" style={{ color: 'var(--accent-podcast)' }} />
                          <span>{t.ytTitle}</span>
                        </h3>
                        <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">{t.ytDesc}</p>
                      </div>
                      <YouTubeInput
                        onExtract={(text, urls) => handleManualInputSuccess(text, urls)}
                        onError={setErrorMsg}
                        onClearMainInput={() => {
                          setExtractedResults([]);
                          setStatus(AppStatus.IDLE);
                        }}
                        isProcessingOverall={status === AppStatus.PROCESSING}
                        language={interfaceLanguage}
                      />
                    </div>
                  )}
                </div>
              </aside>
            )}

            {/* Right Workspace / Editorial Document Canvas */}
            <section
              ref={resultsRef}
              className="flex-1 flex flex-col min-w-0 studio-panel-glass border border-[var(--border-hairline)] shadow-[var(--shadow-card)] rounded-[16px] overflow-hidden h-full relative"
            >
              {extractedResults.length > 0 ? (
                renderExtractionWorkspace()
              ) : uploadedFiles.length > 0 ? (
                <PdfViewer
                  fileData={uploadedFiles[currentFileIndex]}
                  onClear={() => handleRemoveFile(currentFileIndex)}
                  currentFileIndex={currentFileIndex}
                  totalFiles={uploadedFiles.length}
                  onNavigateFile={handleNavigateFile}
                  language={interfaceLanguage}
                />
              ) : (
                <div
                  className="h-full flex-1 overflow-y-auto custom-scrollbar p-5 md:p-8 flex flex-col items-center"
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsMainDragging(true);
                  }}
                  onDragLeave={(e) => {
                    if (e.currentTarget === e.target) {
                      setIsMainDragging(false);
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsMainDragging(false);
                    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                      handleFileSelect(Array.from(e.dataTransfer.files));
                    }
                  }}
                >
                  <div className="my-auto w-full max-w-[540px] flex flex-col items-center gap-5">
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsMainDragging(true);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      setIsMainDragging(false);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsMainDragging(false);
                      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                        handleFileSelect(Array.from(e.dataTransfer.files));
                      }
                    }}
                    onClick={() => mainDropInputRef.current?.click()}
                    className={`w-full rounded-[16px] border border-dashed p-6 md:p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 ease-out group ${
                      isMainDragging
                        ? 'dropzone-pulse'
                        : 'border-[var(--border-strong)] studio-raised-soft hover:bg-[var(--bg-raised)]'
                    }`}
                    style={
                      isMainDragging
                        ? { borderColor: 'var(--accent-files)', backgroundColor: 'var(--accent-files-tint)' }
                        : undefined
                    }
                  >
                    <div className="mb-3 transition-transform duration-200 group-hover:-translate-y-0.5">
                      <EmptyDropzoneIllustration active={isMainDragging} />
                    </div>
                    <h2 className="font-display text-xl font-semibold text-[var(--text-primary)] tracking-tight">
                      {t.readyToExtract}
                    </h2>
                    <p className="text-[var(--text-muted)] max-w-md text-sm mt-1.5 leading-relaxed">
                      {t.readyToExtractDesc}
                    </p>
                    <p className="text-[11px] font-mono text-[var(--text-subtle)] mt-3 tabular-nums">
                      {t.pasteHint} · {t.supportedFormats}
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5">
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        icon={<Upload className="w-3.5 h-3.5" />}
                        onClick={(e) => {
                          e.stopPropagation();
                          mainDropInputRef.current?.click();
                        }}
                      >
                        {t.clickToUpload}
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        icon={<Camera className="w-3.5 h-3.5" />}
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsCameraOpen(true);
                        }}
                      >
                        {t.takePhoto}
                      </Button>
                    </div>

                    <input
                      ref={mainDropInputRef}
                      type="file"
                      className="hidden"
                      accept="image/*,.pdf,.txt,.docx,.pptx,.heic,.heif,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                      multiple
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        if (e.target.files && e.target.files.length > 0) {
                          handleFileSelect(Array.from(e.target.files));
                          e.target.value = '';
                        }
                      }}
                    />
                  </div>

                  <div className="w-full">
                    <StudioBentoGrid
                      language={interfaceLanguage}
                      compact={true}
                      onCameraOpen={() => setIsCameraOpen(true)}
                      onSelectMic={() => setActiveTab('mic')}
                      onSelectText={() => setActiveTab('text')}
                      onSelectYoutube={() => setActiveTab('youtube')}
                      onOpenAiLab={(tab) => {
                        setAiLabInitialTab(tab);
                        setShowAiLabModal(true);
                      }}
                    />
                  </div>
                  </div>
                </div>
              )}
            </section>
          </main>
          {activeMiniAudioUrl && !miniPlayerDismissed && (
            <div className="fixed bottom-5 right-6 z-40">
              <MiniPlayerBar
                audioUrl={activeMiniAudioUrl}
                kind={activeMiniAudioKind}
                host1Name={effectiveHost1Name}
                host2Name={effectiveHost2Name}
                fileName={currentResult?.fileName}
                language={interfaceLanguage}
                isMobile={false}
                onDismiss={() => setMiniPlayerDismissed(true)}
              />
            </div>
          )}
        </>
      )}
    </div>
  );

  if (isDesktopPreview) {
    return (
      <div className="w-full h-[100dvh] bg-[var(--bg-raised)] flex items-center justify-center overflow-hidden">
        {appShell}
      </div>
    );
  }

  return appShell;
}
