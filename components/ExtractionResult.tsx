import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Copy,
  Check,
  Headphones,
  Play,
  Pause,
  Download,
  Loader2,
  FileText,
  Volume2,
  Sparkles,
  MessageSquare,
  Send,
  Globe,
  Zap,
  Settings,
  X,
  LayoutGrid,
  ArrowLeft,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  GitCompare,
} from './Icons';
import { Button } from './Button';
import { translations, Language } from '../utils/translations';
import {
  summarizeText,
  createChatSession,
  ChatSession,
  extractEntities,
  generateQuiz,
  simplifyText,
  generateMindMap,
  extractStructuredData,
  analyzeSentimentAndTone,
  extractCodeSnippets,
  generateContentFromPrompt,
  generateKnowledgeGraph,
  extractKeyInsights,
  compareDocuments,
} from '../services/geminiService';
import { ContentViewMode, SummaryType, SingleFileExtractionResult, CanvasItem, CustomVoice, PodcastStyleId, PodcastFidelityId, PodcastLanguage } from '../types';
import { CanvasView } from './CanvasView';
import { KnowledgeGraph } from './KnowledgeGraph';
import { AnalyticsDashboard } from './AnalyticsDashboard';
import { ToolsPanel } from './ToolsPanel';
import { PodcastStyleDropdown } from './PodcastStyleDropdown';
import { PodcastFidelityDropdown } from './PodcastFidelityDropdown';
import { PodcastHostsDropdown } from './PodcastHostsDropdown';
import { DiffViewer } from './DiffViewer';
import { useDeviceMode } from '../utils/deviceMode';
import { BottomSheet } from './BottomSheet';
import { StudioSelect } from './StudioSelect';
import {
  HostAvatarChip,
  EmptyScriptIllustration,
  EmptyChatIllustration,
  StudioSkeletonLoader,
  StudioWaveform,
} from './StudioIllustrations';

interface ExtractionResultProps {
  currentResult: SingleFileExtractionResult | null;
  controlledViewMode?: ContentViewMode;
  onViewModeChange?: (mode: ContentViewMode) => void;
  controlledToolsOpen?: boolean;
  onToolsOpenChange?: (open: boolean) => void;
  onGeneratePodcastScript?: (style?: PodcastStyleId, fidelity?: PodcastFidelityId) => void;
  onGeneratePodcastAudio?: () => void;
  isGeneratingScript?: boolean;
  isGeneratingAudio?: boolean;
  podcastError?: string | null;
  onClearPodcastError?: () => void;
  onTranslate?: (targetLanguage: Language) => void;
  isTranslating?: boolean;
  onToggleOriginal?: () => void;
  isShowingTranslated?: boolean;

  host1Voice: string;
  host2Voice: string;
  setHost1Voice: (voice: string) => void;
  setHost2Voice: (voice: string) => void;
  host1Name: string;
  host2Name: string;
  setHost1Name?: (name: string) => void;
  setHost2Name?: (name: string) => void;
  podcastLanguage: PodcastLanguage;
  onSetPodcastLanguage: (lang: PodcastLanguage) => void;
  podcastStyle?: PodcastStyleId;
  onSetPodcastStyle?: (style: PodcastStyleId) => void;
  podcastFidelity?: PodcastFidelityId;
  onSetPodcastFidelity?: (fidelity: PodcastFidelityId) => void;

  isGeneratingTts?: boolean;
  ttsAudioUrl?: string | null;
  ttsVoice?: string;
  setTtsVoice?: (voice: string) => void;
  onGenerateTts?: () => void;

  language: Language;

  currentFileIndex: number;
  totalFiles: number;
  onNavigateFile: (direction: 'prev' | 'next') => void;
  allExtractedResults: SingleFileExtractionResult[];
  onUpdateResult: (index: number, updatedResult: Partial<SingleFileExtractionResult>) => void;

  customVoices?: CustomVoice[];
}

const ALL_AVAILABLE_VOICES = [
  { name: 'Fenrir', gender: 'Male' },
  { name: 'Puck', gender: 'Male' },
  { name: 'Charon', gender: 'Male' },
  { name: 'Kore', gender: 'Female' },
  { name: 'Zephyr', gender: 'Female' },
  { name: 'Aoede', gender: 'Female' },
];

export const ExtractionResult: React.FC<ExtractionResultProps> = (props) => {
  const {
    currentResult,
    controlledViewMode,
    onViewModeChange,
    controlledToolsOpen,
    onToolsOpenChange,
    onGeneratePodcastScript,
    onGeneratePodcastAudio,
    isGeneratingScript,
    isGeneratingAudio,
    podcastError,
    onClearPodcastError,
    onTranslate,
    isTranslating,
    onToggleOriginal,
    isShowingTranslated,
    host1Voice,
    host2Voice,
    setHost1Voice,
    setHost2Voice,
    host1Name,
    host2Name,
    setHost1Name,
    setHost2Name,
    podcastLanguage,
    onSetPodcastLanguage,
    podcastStyle: propPodcastStyle,
    onSetPodcastStyle,
    podcastFidelity: propPodcastFidelity,
    onSetPodcastFidelity,
    isGeneratingTts,
    ttsAudioUrl,
    ttsVoice = 'Puck',
    setTtsVoice,
    onGenerateTts,
    language,
    currentFileIndex,
    totalFiles,
    onNavigateFile,
    onUpdateResult,
    allExtractedResults,
    customVoices = [],
  } = props;

  const { isMobile } = useDeviceMode();
  const [internalViewMode, setInternalViewMode] = useState<ContentViewMode>('text');
  const viewMode = controlledViewMode ?? internalViewMode;
  const setViewMode = (mode: ContentViewMode) => {
    setInternalViewMode(mode);
    onViewModeChange?.(mode);
  };
  const [localPodcastStyle, setLocalPodcastStyle] = useState<PodcastStyleId>('standard');
  const activePodcastStyle = propPodcastStyle ?? localPodcastStyle;
  const handleSetPodcastStyle = (style: PodcastStyleId) => {
    setLocalPodcastStyle(style);
    onSetPodcastStyle?.(style);
  };
  const [localPodcastFidelity, setLocalPodcastFidelity] = useState<PodcastFidelityId>('balanced');
  const activePodcastFidelity = propPodcastFidelity ?? localPodcastFidelity;
  const handleSetPodcastFidelity = (fidelity: PodcastFidelityId) => {
    setLocalPodcastFidelity(fidelity);
    onSetPodcastFidelity?.(fidelity);
  };
  const [internalToolsPanel, setInternalToolsPanel] = useState(false);
  const showToolsPanel = controlledToolsOpen ?? internalToolsPanel;
  const setShowToolsPanel = (open: boolean) => {
    setInternalToolsPanel(open);
    onToolsOpenChange?.(open);
  };
  const [showTranslationDropdown, setShowTranslationDropdown] = useState(false);
  const [showTtsControls, setShowTtsControls] = useState(false);
  const [isPlayingTts, setIsPlayingTts] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toolError, setToolError] = useState<string | null>(null);
  const [generationProgress, setGenerationProgress] = useState(0);

  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [summaryType, setSummaryType] = useState<SummaryType>(SummaryType.BULLET_POINTS);
  const [isSimplifying, setIsSimplifying] = useState(false);
  const [showSimplified, setShowSimplified] = useState(false);
  const [isGeneratingEntities, setIsGeneratingEntities] = useState(false);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [isGeneratingMindMap, setIsGeneratingMindMap] = useState(false);
  const [isGeneratingStructuredData, setIsGeneratingStructuredData] = useState(false);
  const [isGeneratingSentiment, setIsGeneratingSentiment] = useState(false);
  const [isGeneratingCodeSnippets, setIsGeneratingCodeSnippets] = useState(false);
  const [isGeneratingContent, setIsGeneratingContent] = useState(false);
  const [contentGenerationPrompt, setContentGenerationPrompt] = useState('');
  const [isGeneratingGraph, setIsGeneratingGraph] = useState(false);
  const [isExtractingInsights, setIsExtractingInsights] = useState(false);
  const [isComparingDocuments, setIsComparingDocuments] = useState(false);
  const [compareDoc1Index, setCompareDoc1Index] = useState(0);
  const [compareDoc2Index, setCompareDoc2Index] = useState(1);
  const [compareTab, setCompareTab] = useState<'ai' | 'diff'>('ai');

  const [isEditingScript, setIsEditingScript] = useState(false);
  const [isPodcastPlaying, setIsPodcastPlaying] = useState(false);
  const [podcastProgress, setPodcastProgress] = useState(0);
  const podcastAudioRef = useRef<HTMLAudioElement | null>(null);

  const [canvasItems, setCanvasItems] = useState<CanvasItem[]>([]);
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'model'; text: string }[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isSendingMessage, setIsSendingMessage] = useState(false);

  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);
  const chatSessionRef = useRef<ChatSession | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const t = translations[language];

  const availableMaleVoices = [
    ...ALL_AVAILABLE_VOICES.filter((v) => v.gender === 'Male'),
    ...customVoices.filter((v) => v.gender === 'Male').map((v) => ({ name: v.name, gender: 'Male', isCustom: true })),
  ];

  const availableFemaleVoices = [
    ...ALL_AVAILABLE_VOICES.filter((v) => v.gender === 'Female'),
    ...customVoices.filter((v) => v.gender === 'Female').map((v) => ({ name: v.name, gender: 'Female', isCustom: true })),
  ];

  const voiceDescriptions: Record<string, string> = {
    Fenrir: language === 'Russian' ? 'Глубокий, бархатный' : 'Deep & grounded',
    Puck: language === 'Russian' ? 'Живой, энергичный' : 'Upbeat & expressive',
    Charon: language === 'Russian' ? 'Уверенный баритон' : 'Authoritative baritone',
    Kore: language === 'Russian' ? 'Тёплый, выразительный' : 'Warm & articulate',
    Zephyr: language === 'Russian' ? 'Лёгкий, мелодичный' : 'Bright & conversational',
    Aoede: language === 'Russian' ? 'Чистый, студийный' : 'Poised & studio-clear',
  };

  const parsedScriptLines = React.useMemo(() => {
    const raw = currentResult?.podcastScript || '';
    if (!raw.trim()) return [];
    const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const h1Lower = (host1Name || 'Алекс').trim().toLowerCase();
    const h2Lower = (host2Name || 'София').trim().toLowerCase();
    let totalWords = 0;

    const entries = lines.map((line) => {
      const match = line.match(/^\*{0,2}([^:\n]{1,40})\*{0,2}\s*:\s*(.+)$/);
      const speaker = match ? match[1].trim() : '';
      const text = match ? match[2].trim() : line;
      const lowerSpeaker = speaker.toLowerCase();
      const isHost2 =
        lowerSpeaker === h2Lower ||
        lowerSpeaker.includes('2') ||
        lowerSpeaker === 'софия' ||
        lowerSpeaker === 'юлия' ||
        lowerSpeaker === 'sofia';
      const isHost1 =
        lowerSpeaker === h1Lower ||
        lowerSpeaker.includes('1') ||
        lowerSpeaker === 'алекс' ||
        lowerSpeaker === 'виктор' ||
        lowerSpeaker === 'alex';
      const hostNum: 1 | 2 = isHost2 && !isHost1 ? 2 : 1;
      const words = text.split(/\s+/).filter(Boolean).length || 1;
      const startWord = totalWords;
      totalWords += words;
      return { speaker: speaker || (hostNum === 1 ? host1Name : host2Name), text, hostNum, startWord, endWord: totalWords };
    });

    return entries.map((e) => ({
      ...e,
      startRatio: totalWords > 0 ? e.startWord / totalWords : 0,
      endRatio: totalWords > 0 ? e.endWord / totalWords : 1,
    }));
  }, [currentResult?.podcastScript, host1Name, host2Name]);

  const getLoadingLabel = () => {
    if (isGeneratingScript) return language === 'Russian' ? 'Пишу сценарий диалога…' : 'Writing dialogue script…';
    if (isGeneratingSummary) return language === 'Russian' ? 'Готовлю выжимку…' : 'Summarizing document…';
    if (isExtractingInsights) return language === 'Russian' ? 'Выделяю ключевые инсайты…' : 'Extracting key insights…';
    if (isComparingDocuments) return language === 'Russian' ? 'Сравниваю документы…' : 'Comparing documents…';
    if (isGeneratingEntities) return language === 'Russian' ? 'Ищу ключевые сущности…' : 'Extracting entities…';
    if (isGeneratingQuiz) return language === 'Russian' ? 'Составляю вопросы…' : 'Building quiz…';
    if (isGeneratingMindMap) return language === 'Russian' ? 'Строю интеллект-карту…' : 'Creating mind map…';
    if (isGeneratingGraph) return language === 'Russian' ? 'Строю граф связей…' : 'Building knowledge graph…';
    if (isGeneratingSentiment) return language === 'Russian' ? 'Анализирую тональность…' : 'Analyzing tone…';
    if (isGeneratingCodeSnippets) return language === 'Russian' ? 'Разбираю фрагменты кода…' : 'Extracting code…';
    if (isGeneratingStructuredData) return language === 'Russian' ? 'Извлекаю таблицы и поля…' : 'Extracting structured data…';
    if (isSimplifying) return language === 'Russian' ? 'Упрощаю текст…' : 'Simplifying text…';
    if (isGeneratingContent) return language === 'Russian' ? 'Создаю текст по запросу…' : 'Generating content…';
    return t.thinking;
  };

  useEffect(() => {
    let interval: any;
    if (isGeneratingAudio) {
      setGenerationProgress(0);
      interval = setInterval(() => {
        setGenerationProgress((prev) => {
          if (prev >= 90) return prev;
          return prev + Math.floor(Math.random() * 5) + 1;
        });
      }, 800);
    } else {
      setGenerationProgress(100);
    }
    return () => clearInterval(interval);
  }, [isGeneratingAudio]);

  useEffect(() => {
    if (currentResult?.text && canvasItems.length === 0) {
      setCanvasItems([
        {
          id: 'doc-initial',
          type: 'text',
          content: currentResult.text.substring(0, 500),
          x: 100,
          y: 100,
          width: 300,
        },
      ]);
    }
  }, [currentResult]);

  useEffect(() => {
    if (ttsAudioUrl && ttsAudioRef.current) {
      ttsAudioRef.current.src = ttsAudioUrl;
      ttsAudioRef.current.load();
      setIsPlayingTts(false);
    }
  }, [ttsAudioUrl]);

  useEffect(() => {
    const handleOtherAudio = (ev: Event) => {
      const detail = (ev as CustomEvent<string>).detail;
      if (detail !== 'extraction-tts' && ttsAudioRef.current && !ttsAudioRef.current.paused) {
        ttsAudioRef.current.pause();
        setIsPlayingTts(false);
      }
      if (detail !== 'extraction-podcast' && podcastAudioRef.current && !podcastAudioRef.current.paused) {
        podcastAudioRef.current.pause();
        setIsPodcastPlaying(false);
      }
    };
    window.addEventListener('vd-studio-audio-start', handleOtherAudio);
    return () => window.removeEventListener('vd-studio-audio-start', handleOtherAudio);
  }, []);

  const toggleTtsAudio = () => {
    if (!ttsAudioRef.current) return;
    if (isPlayingTts) {
      ttsAudioRef.current.pause();
      setIsPlayingTts(false);
    } else {
      window.dispatchEvent(new CustomEvent('vd-studio-audio-start', { detail: 'extraction-tts' }));
      ttsAudioRef.current.play();
      setIsPlayingTts(true);
    }
  };

  const baseContent =
    isShowingTranslated && currentResult?.translatedText
      ? currentResult.translatedText
      : currentResult?.text || '';

  const activeContent =
    showSimplified && currentResult?.simplifiedText ? currentResult.simplifiedText : baseContent;

  let displayedContent = activeContent;
  let isContentLoading = false;

  if (viewMode === 'script') {
    displayedContent = currentResult?.podcastScript || '';
  } else if (viewMode === 'summary') {
    displayedContent = currentResult?.summaryText || '';
    isContentLoading = isGeneratingSummary;
  } else if (viewMode === 'entities') {
    displayedContent = currentResult?.entitiesText || '';
    isContentLoading = isGeneratingEntities;
  } else if (viewMode === 'quiz') {
    displayedContent = currentResult?.quizText || '';
    isContentLoading = isGeneratingQuiz;
  } else if (viewMode === 'mindmap') {
    displayedContent = currentResult?.mindMapCode || '';
    isContentLoading = isGeneratingMindMap;
  } else if (viewMode === 'generate') {
    displayedContent = currentResult?.generatedContent || '';
    isContentLoading = isGeneratingContent;
  } else if (viewMode === 'sentiment') {
    displayedContent = currentResult?.sentimentAnalysis ? JSON.stringify(currentResult.sentimentAnalysis, null, 2) : '';
    isContentLoading = isGeneratingSentiment;
  } else if (viewMode === 'code') {
    displayedContent = currentResult?.codeSnippets ? JSON.stringify(currentResult.codeSnippets, null, 2) : '';
    isContentLoading = isGeneratingCodeSnippets;
  } else if (viewMode === 'analytics') {
    isContentLoading = isGeneratingStructuredData;
  } else if (viewMode === 'graph') {
    isContentLoading = isGeneratingGraph;
  } else if (viewMode === 'insights') {
    displayedContent = currentResult?.keyInsights
      ? currentResult.keyInsights
          .map((ins) => `[${ins.importance}] ${ins.title}\n${ins.summary}`)
          .join('\n\n')
      : '';
    isContentLoading = isExtractingInsights;
  } else if (viewMode === 'comparison') {
    displayedContent = currentResult?.comparisonOutput || '';
    isContentLoading = isComparingDocuments;
  } else if (viewMode === 'text') {
    isContentLoading = isSimplifying;
  }

  const canCompare = allExtractedResults.length >= 2;

  useEffect(() => {
    setShowSimplified(false);
    setChatHistory([]);
    setToolError(null);
    chatSessionRef.current = null;
  }, [currentFileIndex]);

  useEffect(() => {
    if (allExtractedResults.length >= 2) {
      const idx1 = Math.min(currentFileIndex, allExtractedResults.length - 1);
      setCompareDoc1Index(idx1);
      setCompareDoc2Index(idx1 === 0 ? 1 : 0);
    }
  }, [allExtractedResults.length, currentFileIndex]);

  const handleToolAction = async (
    action: () => Promise<any>,
    setter: (v: boolean) => void,
    resultKey: keyof SingleFileExtractionResult
  ) => {
    if (!activeContent) return;
    setter(true);
    setToolError(null);
    try {
      const result = await action();
      onUpdateResult(currentFileIndex, { [resultKey]: result });
    } catch (e: any) {
      console.error(e);
      setToolError(e?.message || 'Action failed. Please try again.');
    } finally {
      setter(false);
    }
  };

  const handleToggleSimplified = async () => {
    if (!baseContent) return;
    if (showSimplified) {
      setShowSimplified(false);
      return;
    }
    if (currentResult?.simplifiedText) {
      setShowSimplified(true);
      return;
    }
    setIsSimplifying(true);
    setToolError(null);
    try {
      const simplified = await simplifyText(baseContent, language);
      onUpdateResult(currentFileIndex, { simplifiedText: simplified });
      setShowSimplified(true);
    } catch (e: any) {
      console.error(e);
      setToolError(e?.message || 'Failed to simplify text.');
    } finally {
      setIsSimplifying(false);
    }
  };

  const generateSummaryHandler = (overrideType?: SummaryType) => {
    const selectedType = overrideType || summaryType;
    return handleToolAction(() => summarizeText(activeContent, selectedType, language), setIsGeneratingSummary, 'summaryText');
  };
  const extractEntitiesHandler = () => handleToolAction(() => extractEntities(activeContent), setIsGeneratingEntities, 'entitiesText');
  const generateQuizHandler = () => handleToolAction(() => generateQuiz(activeContent, language), setIsGeneratingQuiz, 'quizText');
  const generateMindMapHandler = () => handleToolAction(() => generateMindMap(activeContent), setIsGeneratingMindMap, 'mindMapCode');
  const extractStructuredDataHandler = () => handleToolAction(() => extractStructuredData(activeContent), setIsGeneratingStructuredData, 'structuredDataOutput');
  const analyzeSentimentHandler = () => handleToolAction(() => analyzeSentimentAndTone(activeContent), setIsGeneratingSentiment, 'sentimentAnalysis');
  const extractCodeSnippetsHandler = () => handleToolAction(() => extractCodeSnippets(activeContent), setIsGeneratingCodeSnippets, 'codeSnippets');
  const generateGraphHandler = () => handleToolAction(() => generateKnowledgeGraph(activeContent), setIsGeneratingGraph, 'knowledgeGraph');
  const extractInsightsHandler = () => handleToolAction(() => extractKeyInsights(activeContent, language), setIsExtractingInsights, 'keyInsights');
  const compareDocumentsHandler = async () => {
    if (allExtractedResults.length < 2) return;
    const doc1 = allExtractedResults[compareDoc1Index]?.text || '';
    const doc2 = allExtractedResults[compareDoc2Index]?.text || '';
    if (!doc1 || !doc2) return;
    setIsComparingDocuments(true);
    setToolError(null);
    try {
      const comparison = await compareDocuments(doc1, doc2, language);
      onUpdateResult(currentFileIndex, { comparisonOutput: comparison });
    } catch (e: any) {
      console.error(e);
      setToolError(e?.message || 'Comparison failed. Please try again.');
    } finally {
      setIsComparingDocuments(false);
    }
  };
  const generateContentHandler = () => {
    if (!contentGenerationPrompt.trim()) return;
    return handleToolAction(() => generateContentFromPrompt(activeContent, contentGenerationPrompt, language), setIsGeneratingContent, 'generatedContent');
  };

  useEffect(() => {
    chatSessionRef.current = null;
  }, [activeContent]);

  const handleSendMessage = async () => {
    if (!chatInput.trim() || !activeContent) return;
    setIsSendingMessage(true);
    const userMsg = chatInput;
    setChatInput('');
    setChatHistory((prev) => [...prev, { role: 'user', text: userMsg }, { role: 'model', text: '' }]);

    try {
      if (!chatSessionRef.current) chatSessionRef.current = createChatSession(activeContent);
      const reply = await chatSessionRef.current.sendMessageStream({ message: userMsg }, (_chunk, fullText) => {
        setChatHistory((prev) => {
          const next = [...prev];
          if (next.length > 0 && next[next.length - 1].role === 'model') {
            next[next.length - 1] = { role: 'model', text: fullText };
          }
          return next;
        });
      });
      if (!reply) {
        setChatHistory((prev) => {
          const next = [...prev];
          if (next.length > 0 && next[next.length - 1].role === 'model') {
            next[next.length - 1] = { role: 'model', text: 'No response.' };
          }
          return next;
        });
      }
    } catch (e: any) {
      setChatHistory((prev) => {
        const next = [...prev];
        if (next.length > 0 && next[next.length - 1].role === 'model') {
          next[next.length - 1] = { role: 'model', text: e?.message || 'Error sending message.' };
        }
        return next;
      });
    } finally {
      setIsSendingMessage(false);
    }
  };

  const handleScriptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onUpdateResult(currentFileIndex, { podcastScript: e.target.value });
  };

  const handleCopyText = async () => {
    const textToCopy = displayedContent || activeContent;
    if (!textToCopy) return;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (e) {
      console.error('Copy failed:', e);
    }
  };

  const handleDownloadCurrentText = () => {
    const textToDownload = displayedContent || activeContent;
    if (!textToDownload) return;
    const filename = viewMode === 'script' ? 'podcast-script.txt' : `${viewMode}-output.txt`;
    const blob = new Blob([textToDownload], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const podcastTabLabel = language === 'Russian' ? 'Подкаст' : 'Podcast';

  const getActiveViewTitle = () => {
    switch (viewMode) {
      case 'text':
        return t.sourceText;
      case 'chat':
        return t.chat;
      case 'summary':
        return t.summary;
      case 'script':
        return t.podcastScript;
      case 'entities':
        return t.entities;
      case 'quiz':
        return t.quiz;
      case 'mindmap':
        return t.mindMap;
      case 'structuredData':
        return t.structuredData;
      case 'sentiment':
        return t.sentimentAnalysis;
      case 'code':
        return t.codeAnalysis;
      case 'generate':
        return t.generateContent;
      case 'insights':
        return t.keyInsights;
      case 'comparison':
        return t.comparison;
      case 'canvas':
        return 'Canvas';
      case 'graph':
        return 'Knowledge Graph';
      case 'analytics':
        return t.structuredData;
      default:
        return '';
    }
  };

  const activeSection =
    viewMode === 'script' ? 'podcast' : viewMode === 'chat' ? 'chat' : 'text';

  const iconActionBtn = isMobile
    ? 'min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)] transition-colors duration-150 flex-shrink-0'
    : 'h-8 w-8 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)] transition-colors duration-150 flex-shrink-0';

  return (
    <div
      data-section={activeSection}
      className="flex flex-col flex-1 min-h-0 h-full bg-[var(--bg-surface)] overflow-hidden relative w-full max-w-full"
    >
      {/* Workspace Top Toolbar */}
      <div className="min-h-[48px] px-3 sm:px-5 py-1.5 sm:py-0 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] z-20 flex-shrink-0 max-w-full">
        {/* Left Tabs */}
        <div className="flex items-center gap-1 min-w-0 overflow-x-auto no-scrollbar">
          {viewMode !== 'text' && viewMode !== 'chat' && viewMode !== 'script' ? (
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setViewMode('text')}
                className={`flex items-center gap-1.5 px-2.5 ${isMobile ? 'min-h-[44px]' : 'py-1.5'} rounded-full hover:bg-[var(--bg-raised)] text-[var(--text-primary)] font-medium text-xs transition-colors duration-150 flex-shrink-0`}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{language === 'Russian' ? 'Назад' : 'Back'}</span>
              </button>
              <span className="text-[var(--border-strong)]">/</span>
              <span className="font-display text-xs font-semibold text-[var(--text-primary)] truncate">
                {getActiveViewTitle()}
              </span>
            </div>
          ) : isMobile ? (
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: 'var(--section-accent)' }}
              />
              <span className="font-display text-xs font-semibold text-[var(--text-primary)] truncate">
                {viewMode === 'script'
                  ? podcastTabLabel
                  : viewMode === 'chat'
                  ? t.chat
                  : isShowingTranslated
                  ? t.translated
                  : t.sourceText}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1 h-full">
              {[
                { id: 'text' as const, icon: <FileText className="w-3.5 h-3.5" />, label: isShowingTranslated ? t.translated : t.sourceText, accent: 'var(--accent-text)' },
                { id: 'script' as const, icon: <Headphones className="w-3.5 h-3.5" />, label: podcastTabLabel, accent: 'var(--accent-podcast)', title: t.generatePodcast },
                { id: 'chat' as const, icon: <MessageSquare className="w-3.5 h-3.5" />, label: t.chat, accent: 'var(--accent-chat)' },
              ].map((tab) => {
                const isAct = viewMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setViewMode(tab.id)}
                    title={tab.title}
                    className={`relative flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap ${
                      isAct
                        ? 'text-[var(--text-primary)] font-semibold'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span style={isAct ? { color: tab.accent } : undefined}>{tab.icon}</span>
                    <span>{tab.label}</span>
                    {isAct && (
                      <motion.span
                        layoutId="workspaceTabIndicator"
                        transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                        className="absolute bottom-0 left-2 right-2 h-[2px] rounded-full"
                        style={{ backgroundColor: tab.accent }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Subtle Action Controls */}
        <div className="flex items-center gap-1 flex-shrink-0">
          {totalFiles > 1 && (
            <div className="flex items-center gap-1 bg-[var(--bg-raised)] px-1.5 py-0.5 rounded-full border border-[var(--border-hairline)] mr-1">
              <button
                type="button"
                onClick={() => onNavigateFile('prev')}
                disabled={currentFileIndex === 0}
                className="p-1 rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-35"
                title={t.previousDocument}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span
                className="text-[11px] font-mono tabular-nums text-[var(--text-primary)] px-1 max-w-[110px] truncate"
                title={currentResult?.fileName || `${t.doc} ${currentFileIndex + 1}`}
              >
                {currentFileIndex + 1} / {totalFiles}
              </span>
              <button
                type="button"
                onClick={() => onNavigateFile('next')}
                disabled={currentFileIndex >= totalFiles - 1}
                className="p-1 rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-35"
                title={t.nextDocument}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {viewMode === 'text' && (
            <button
              type="button"
              onClick={handleToggleSimplified}
              disabled={isSimplifying}
              className={`${iconActionBtn} ${showSimplified ? 'bg-[var(--section-tint)]' : ''}`}
              style={showSimplified ? { color: 'var(--section-accent)' } : undefined}
              title={t.simplifyText}
            >
              {isSimplifying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
            </button>
          )}

          {(viewMode === 'text' || viewMode === 'summary') && (
            ttsAudioUrl ? (
              <div className="flex items-center gap-1 bg-[var(--bg-raised)] border border-[var(--border-hairline)] rounded-full px-1.5 py-1">
                <button
                  type="button"
                  onClick={toggleTtsAudio}
                  className="p-1 rounded-full text-[#121110] hover:brightness-105 transition-all"
                  style={{ backgroundColor: 'var(--accent-podcast-solid)' }}
                  title={isPlayingTts ? t.pauseAudio : t.playAudio}
                >
                  {isPlayingTts ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                </button>
                <button
                  type="button"
                  onClick={() => setShowTtsControls(!showTtsControls)}
                  className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  title={t.ttsSettings}
                >
                  <Settings className="w-3.5 h-3.5" />
                </button>
                <a
                  href={ttsAudioUrl}
                  download="speech.wav"
                  className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  title={t.download}
                >
                  <Download className="w-3.5 h-3.5" />
                </a>
                <audio ref={ttsAudioRef} onEnded={() => setIsPlayingTts(false)} className="hidden" />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowTtsControls(!showTtsControls)}
                className={`${iconActionBtn} ${showTtsControls ? 'bg-[var(--bg-raised)] text-[var(--text-primary)]' : ''}`}
                title={t.readAloud}
              >
                <Volume2 className="w-4 h-4" />
              </button>
            )
          )}

          {viewMode === 'text' && onTranslate && (
            <div className="relative flex-shrink-0">
              <button
                type="button"
                onClick={() => setShowTranslationDropdown(!showTranslationDropdown)}
                className={`${iconActionBtn} ${isShowingTranslated ? 'bg-[var(--section-tint)]' : ''}`}
                style={isShowingTranslated ? { color: 'var(--section-accent)' } : undefined}
                title={t.translate}
              >
                {isTranslating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
              </button>
              {isMobile ? (
                <BottomSheet isOpen={showTranslationDropdown} onClose={() => setShowTranslationDropdown(false)} title={t.translate}>
                  <div className="space-y-1">
                    {isShowingTranslated && (
                      <button
                        type="button"
                        onClick={() => {
                          onToggleOriginal && onToggleOriginal();
                          setShowTranslationDropdown(false);
                        }}
                        className="block w-full text-left px-3 min-h-[44px] py-2.5 rounded-[8px] hover:bg-[var(--bg-raised)] text-sm font-semibold border-b border-[var(--border-hairline)]"
                        style={{ color: 'var(--section-accent)' }}
                      >
                        {t.original}
                      </button>
                    )}
                    {['English', 'Russian', 'Slovak'].map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => {
                          onTranslate(lang as Language);
                          setShowTranslationDropdown(false);
                        }}
                        className="block w-full text-left px-3 min-h-[44px] py-2.5 rounded-[8px] hover:bg-[var(--bg-raised)] text-sm text-[var(--text-primary)]"
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </BottomSheet>
              ) : (
                showTranslationDropdown && (
                  <div className="animate-popover-enter origin-top-right absolute right-0 mt-1.5 w-44 max-w-[calc(100vw-16px)] bg-[var(--bg-surface)] shadow-[var(--shadow-popover)] rounded-[14px] border border-[var(--border-strong)] p-1.5 z-50">
                    {isShowingTranslated && (
                      <button
                        type="button"
                        onClick={() => {
                          onToggleOriginal && onToggleOriginal();
                          setShowTranslationDropdown(false);
                        }}
                        className="block w-full text-left px-3 py-1.5 rounded-[8px] hover:bg-[var(--bg-raised)] text-xs font-semibold border-b border-[var(--border-hairline)] mb-1"
                        style={{ color: 'var(--section-accent)' }}
                      >
                        {t.original}
                      </button>
                    )}
                    {['English', 'Russian', 'Slovak'].map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => {
                          onTranslate(lang as Language);
                          setShowTranslationDropdown(false);
                        }}
                        className="block w-full text-left px-3 py-1.5 rounded-[8px] hover:bg-[var(--bg-raised)] text-xs text-[var(--text-primary)]"
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                )
              )}
            </div>
          )}

          {(displayedContent || activeContent) && viewMode !== 'chat' && viewMode !== 'canvas' && (
            <>
              <button type="button" onClick={handleCopyText} className={iconActionBtn} title={t.copy}>
                {copied ? <Check className="w-4 h-4 animate-check-draw" style={{ color: 'var(--accent-podcast)' }} /> : <Copy className="w-4 h-4" />}
              </button>
              <button type="button" onClick={handleDownloadCurrentText} className={iconActionBtn} title={t.download}>
                <Download className="w-4 h-4" />
              </button>
            </>
          )}

          {!isMobile && (
            <>
              <div className="w-px h-4 bg-[var(--border-hairline)] mx-1" />

              <button
                type="button"
                onClick={() => setShowToolsPanel(true)}
                className="flex items-center gap-1.5 px-3 h-8 rounded-full bg-[var(--bg-raised)] hover:brightness-105 border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] transition-all duration-150 whitespace-nowrap active:scale-[0.97]"
                title={t.moreTools}
              >
                <LayoutGrid className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span>{t.moreTools}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Inline Tool Error Banner */}
      {toolError && (
        <div className="mx-3 sm:mx-6 mt-3 px-4 py-3 rounded-[12px] bg-[var(--accent-mic-tint)] border border-[rgba(242,107,91,0.28)] text-[var(--accent-mic)] text-xs font-medium flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span className="wrap-anywhere">{toolError}</span>
          </div>
          <button type="button" onClick={() => setToolError(null)} className="p-1.5 hover:bg-[var(--bg-surface)] rounded-full flex-shrink-0">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Simplified Notice */}
      {viewMode === 'text' && showSimplified && currentResult?.simplifiedText && (
        <div className="mx-3 sm:mx-6 mt-3 px-4 py-2.5 rounded-[12px] bg-[var(--bg-raised)] border border-[var(--border-hairline)] text-[var(--text-muted)] text-xs flex flex-wrap items-center justify-between gap-2">
          <span className="wrap-anywhere">{t.simplifiedVersionDesc}</span>
          <button
            type="button"
            onClick={() => setShowSimplified(false)}
            className="font-semibold hover:underline flex-shrink-0 min-h-[32px]"
            style={{ color: 'var(--section-accent)' }}
          >
            {t.showOriginal}
          </button>
        </div>
      )}

      {/* TTS Controls (Custom StudioSelect) */}
      {showTtsControls && (
        <div className="px-3.5 sm:px-5 py-3 bg-[var(--bg-raised)] border-b border-[var(--border-hairline)]">
          <div className={`flex gap-2.5 items-stretch sm:items-end ${isMobile ? 'flex-col' : 'flex-wrap'} max-w-[760px] mx-auto`}>
            <div className="flex-1 min-w-[200px]">
              <StudioSelect
                label={t.voice}
                value={ttsVoice}
                onChange={(val) => setTtsVoice && setTtsVoice(val)}
                compact
                options={ALL_AVAILABLE_VOICES.map((v) => ({
                  value: v.name,
                  label: `${v.name} (${v.gender})`,
                  subtitle: voiceDescriptions[v.name],
                  icon: <HostAvatarChip host={v.gender === 'Female' ? 2 : 1} name={v.name} size={20} />,
                }))}
              />
            </div>
            <Button onClick={onGenerateTts} isLoading={isGeneratingTts} className={isMobile ? 'w-full min-h-[44px]' : 'min-h-[36px] text-xs'}>
              {t.generateAudio}
            </Button>
          </div>
        </div>
      )}

      {/* Editorial Workspace Canvas */}
      <div className={`flex-1 min-h-0 overflow-y-auto overflow-x-hidden ${isMobile ? 'fluid-pad pb-6' : 'px-6 py-8 md:px-10 md:py-10'} bg-[var(--bg-base)] relative custom-scrollbar max-w-full`}>
        {isContentLoading ? (
          <StudioSkeletonLoader label={getLoadingLabel()} />
        ) : viewMode === 'script' ? (
          <div className={`flex flex-col ${isMobile ? 'gap-4' : 'gap-6'} max-w-[780px] mx-auto w-full animate-tab-enter`}>
            <div
              className={`bg-[var(--bg-surface)] ${isMobile ? 'p-4 space-y-4' : 'p-6 space-y-6'} rounded-[16px] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] w-full relative overflow-hidden`}
              style={{
                backgroundImage: 'linear-gradient(145deg, var(--accent-podcast-tint), transparent 55%)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border-hairline)]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex items-center -space-x-1.5 flex-shrink-0">
                    <HostAvatarChip host={1} name={host1Name} size={24} />
                    <HostAvatarChip host={2} name={host2Name} size={24} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-semibold flex items-center gap-2 text-[var(--text-primary)] min-w-0">
                      <span className="truncate">Podcast Studio</span>
                    </h3>
                    <span className="text-[10px] font-mono text-[var(--text-subtle)] block truncate">
                      {host1Name || 'Алекс'} &amp; {host2Name || 'София'} ·{' '}
                      {podcastLanguage === 'Bilingual' ? 'RU + EN' : podcastLanguage}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <StudioWaveform isPlaying={isPodcastPlaying} bars={7} />
                  <span className="studio-telemetry-pill">2-HOST AUDIO</span>
                </div>
              </div>

              {currentResult?.audioUrl && !isGeneratingAudio && (
                <div className="p-3.5 bg-[var(--bg-raised)] rounded-[12px] border border-[var(--border-hairline)] flex flex-col gap-3 w-full">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <StudioWaveform isPlaying={isPodcastPlaying} />
                      <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                        {isPodcastPlaying
                          ? language === 'Russian'
                            ? 'В эфире'
                            : 'Playing episode'
                          : language === 'Russian'
                          ? 'Выпуск готов'
                          : 'Episode ready'}
                      </span>
                    </div>
                    <a
                      href={currentResult.audioUrl}
                      download="podcast.wav"
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full text-[#121110] text-xs font-semibold transition-all hover:brightness-105 active:scale-[0.97] flex-shrink-0"
                      style={{ backgroundColor: 'var(--accent-podcast-solid)' }}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{t.download} WAV</span>
                    </a>
                  </div>
                  <audio
                    ref={podcastAudioRef}
                    controls
                    src={currentResult.audioUrl}
                    onPlay={() => {
                      window.dispatchEvent(new CustomEvent('vd-studio-audio-start', { detail: 'extraction-podcast' }));
                      setIsPodcastPlaying(true);
                    }}
                    onPause={() => setIsPodcastPlaying(false)}
                    onEnded={() => {
                      setIsPodcastPlaying(false);
                      setPodcastProgress(0);
                    }}
                    onTimeUpdate={(e) => {
                      const el = e.currentTarget;
                      if (el.duration > 0) {
                        setPodcastProgress(el.currentTime / el.duration);
                      }
                    }}
                    className="w-full max-w-full h-10"
                  />
                </div>
              )}

              <div className={`grid ${isMobile ? 'grid-cols-1 gap-3.5' : 'grid-cols-1 md:grid-cols-2 gap-4'}`}>
                <StudioSelect
                  label={t.podcastLanguage}
                  value={podcastLanguage}
                  onChange={(val) => onSetPodcastLanguage(val as PodcastLanguage)}
                  disabled={isGeneratingScript || isGeneratingAudio}
                  options={[
                    { value: 'English', label: 'English', subtitle: 'EN script & dialogue' },
                    { value: 'Russian', label: 'Russian', subtitle: 'Русский сценарий' },
                    {
                      value: 'Bilingual',
                      label: language === 'Russian' ? 'Русский + English (Смешанный)' : 'RU + EN (Mixed Bilingual)',
                      subtitle:
                        language === 'Russian'
                          ? 'Русские и английские слова на своих языках'
                          : 'Russian & English voiced natively',
                    },
                    { value: 'Slovak', label: 'Slovak', subtitle: 'Slovenský dialóg' },
                  ]}
                />

                <PodcastHostsDropdown
                  host1Name={host1Name}
                  host2Name={host2Name}
                  onChangeHost1={(name) => setHost1Name?.(name)}
                  onChangeHost2={(name) => setHost2Name?.(name)}
                  language={language}
                  disabled={isGeneratingScript || isGeneratingAudio}
                />
              </div>

              <div className={`grid ${isMobile ? 'grid-cols-1 gap-3.5' : 'grid-cols-1 md:grid-cols-2 gap-4'}`}>
                <StudioSelect
                  label={`Male · ${host1Name || 'Алекс'}`}
                  value={host1Voice}
                  onChange={setHost1Voice}
                  disabled={isGeneratingScript || isGeneratingAudio}
                  options={availableMaleVoices.map((v) => ({
                    value: v.name,
                    label: (v as any).isCustom ? `${v.name} (Custom)` : v.name,
                    subtitle: (v as any).isCustom ? 'Custom cloned voice' : voiceDescriptions[v.name],
                    group: (v as any).isCustom ? 'My Custom Voices' : 'Standard AI Voices',
                    icon: <HostAvatarChip host={1} name={host1Name} size={20} />,
                  }))}
                />

                <StudioSelect
                  label={`Female · ${host2Name || 'София'}`}
                  value={host2Voice}
                  onChange={setHost2Voice}
                  disabled={isGeneratingScript || isGeneratingAudio}
                  options={availableFemaleVoices.map((v) => ({
                    value: v.name,
                    label: (v as any).isCustom ? `${v.name} (Custom)` : v.name,
                    subtitle: (v as any).isCustom ? 'Custom cloned voice' : voiceDescriptions[v.name],
                    group: (v as any).isCustom ? 'My Custom Voices' : 'Standard AI Voices',
                    icon: <HostAvatarChip host={2} name={host2Name} size={20} />,
                  }))}
                />
              </div>

              {podcastError && !isGeneratingAudio && !isGeneratingScript && (
                <div className="px-3.5 py-2.5 rounded-[12px] bg-[var(--accent-mic-tint)] border border-[rgba(242,107,91,0.28)] text-[var(--accent-mic)] text-xs font-medium flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span className="wrap-anywhere">{podcastError}</span>
                  </div>
                  {onClearPodcastError && (
                    <button
                      type="button"
                      onClick={onClearPodcastError}
                      className="p-1 hover:bg-[var(--bg-surface)] rounded-full flex-shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}

              {isGeneratingAudio && (
                <div className="p-3.5 rounded-[12px] bg-[var(--bg-raised)] border border-[var(--border-hairline)] space-y-2">
                  <div className="flex justify-between items-center text-xs font-mono tabular-nums text-[var(--text-primary)]">
                    <span className="flex items-center gap-2">
                      <StudioWaveform isPlaying={true} bars={6} />
                      <span>{language === 'Russian' ? 'Озвучиваю ведущих…' : t.generatingSpeech}</span>
                    </span>
                    <span style={{ color: 'var(--accent-podcast)' }}>{generationProgress}%</span>
                  </div>
                  <div className="w-full bg-[var(--bg-surface)] rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300 ease-out"
                      style={{ width: `${generationProgress}%`, backgroundColor: 'var(--accent-podcast-solid)' }}
                    />
                  </div>
                </div>
              )}

              <div className={`flex ${isMobile ? 'flex-col items-stretch gap-3 pt-1' : 'flex-wrap items-center justify-between gap-3 pt-2'}`}>
                <div className={`flex ${isMobile ? 'flex-col items-stretch gap-3 w-full' : 'flex-wrap items-center gap-2.5'}`}>
                  <PodcastStyleDropdown
                    value={activePodcastStyle}
                    onChange={handleSetPodcastStyle}
                    disabled={isGeneratingScript || isGeneratingAudio}
                  />
                  <PodcastFidelityDropdown
                    value={activePodcastFidelity}
                    onChange={handleSetPodcastFidelity}
                    disabled={isGeneratingScript || isGeneratingAudio}
                  />
                </div>

                {!isMobile && (
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:ml-auto">
                    <Button
                      onClick={() => onGeneratePodcastScript?.(activePodcastStyle, activePodcastFidelity)}
                      isLoading={isGeneratingScript}
                      variant="secondary"
                      disabled={isGeneratingAudio}
                    >
                      {currentResult?.podcastScript
                        ? language === 'Russian'
                          ? 'Пересоздать сценарий'
                          : 'Regenerate Script'
                        : language === 'Russian'
                        ? '1. Создать сценарий диалога'
                        : '1. Generate Script'}
                    </Button>

                    <Button
                      onClick={onGeneratePodcastAudio}
                      isLoading={isGeneratingAudio}
                      variant="primary"
                      disabled={!currentResult?.podcastScript || isGeneratingAudio}
                      icon={<Sparkles className="w-4 h-4" />}
                    >
                      {language === 'Russian' ? '2. Озвучить диалог (Аудио)' : '2. Generate Audio'}
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Editorial Script Card */}
            <div className="flex-1 bg-[var(--bg-surface)] rounded-[14px] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] overflow-hidden flex flex-col min-h-[260px]">
              <div className="px-4 py-3 border-b border-[var(--border-hairline)] flex flex-wrap justify-between items-center gap-2 bg-[var(--bg-raised)]">
                <div className="flex items-center gap-2">
                  <span className="studio-label">{t.podcastScript}</span>
                  {parsedScriptLines.length > 0 && (
                    <span className="text-[11px] font-mono text-[var(--text-muted)]">
                      · {parsedScriptLines.length} {language === 'Russian' ? 'реплик' : 'lines'}
                    </span>
                  )}
                </div>
                {currentResult?.podcastScript && (
                  <button
                    type="button"
                    onClick={() => setIsEditingScript((prev) => !prev)}
                    className="px-2.5 py-1 rounded-full text-[11px] font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                  >
                    {isEditingScript
                      ? language === 'Russian'
                        ? 'Вид сценария'
                        : 'Editorial View'
                      : language === 'Russian'
                      ? 'Редактировать'
                      : 'Edit Script'}
                  </button>
                )}
              </div>

              {isGeneratingScript ? (
                <div className="p-5">
                  <StudioSkeletonLoader label={language === 'Russian' ? 'Пишу сценарий…' : 'Writing podcast script…'} />
                </div>
              ) : isEditingScript ? (
                <textarea
                  value={currentResult?.podcastScript || ''}
                  onChange={handleScriptChange}
                  className={`flex-1 w-full min-h-[260px] ${isMobile ? 'p-4 text-base' : 'p-6 text-[15px]'} bg-transparent border-none resize-none focus:outline-none font-sans leading-[1.65] text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] wrap-anywhere`}
                  placeholder={
                    language === 'Russian'
                      ? 'Здесь появится сценарий. Нажмите «Создать сценарий», и ведущие начнут разговор.'
                      : 'Podcast script will appear here. Generate a script to begin...'
                  }
                />
              ) : parsedScriptLines.length > 0 ? (
                <div className="divide-y divide-[var(--border-hairline)]">
                  {parsedScriptLines.map((line, idx) => {
                    const isActiveLine =
                      isPodcastPlaying &&
                      podcastProgress >= line.startRatio &&
                      podcastProgress <= line.endRatio;
                    const accentColor = line.hostNum === 1 ? 'var(--accent-files)' : 'var(--accent-podcast)';
                    return (
                      <div
                        key={idx}
                        className={`flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4 px-4 sm:px-6 ${
                          idx % 2 === 0 ? 'py-4 bg-transparent' : 'py-4 studio-raised-soft'
                        } transition-colors duration-200 relative ${
                          isActiveLine ? 'bg-[var(--accent-podcast-tint)]' : ''
                        }`}
                      >
                        {isActiveLine && (
                          <span
                            className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full"
                            style={{ backgroundColor: 'var(--accent-podcast)' }}
                          />
                        )}
                        <div className="flex items-center gap-2 sm:w-36 flex-shrink-0 pt-0.5">
                          <HostAvatarChip host={line.hostNum} name={line.speaker} size={24} />
                          <span
                            className="font-mono text-xs font-semibold tracking-tight truncate"
                            style={{ color: accentColor }}
                          >
                            {line.speaker}
                          </span>
                        </div>
                        <p className="flex-1 text-[15px] leading-[1.65] text-[var(--text-primary)] wrap-anywhere">
                          {line.text}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-4">
                  <EmptyScriptIllustration />
                  <p className="text-sm text-[var(--text-muted)] max-w-sm leading-relaxed">
                    {language === 'Russian'
                      ? 'Здесь появится сценарий. Нажмите «Создать сценарий», и ведущие начнут разговор.'
                      : 'Your dialogue script will appear here. Click Generate Script to start the conversation.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsEditingScript(true)}
                    className="text-xs font-medium text-[var(--text-subtle)] hover:text-[var(--text-primary)] underline underline-offset-4 transition-colors"
                  >
                    {language === 'Russian' ? 'Или написать реплики вручную' : 'Or write dialogue manually'}
                  </button>
                </div>
              )}
            </div>

            {isMobile && (
              <div className="sticky bottom-1 z-20 studio-sticky-bar border border-[var(--border-strong)] rounded-[14px] p-2.5 shadow-[var(--shadow-raised)] flex flex-col gap-2">
                {!currentResult?.podcastScript ? (
                  <Button
                    onClick={() => onGeneratePodcastScript?.(activePodcastStyle, activePodcastFidelity)}
                    isLoading={isGeneratingScript}
                    variant="primary"
                    size="lg"
                    disabled={isGeneratingAudio}
                    className="w-full min-h-[44px]"
                  >
                    {language === 'Russian' ? '1. Создать сценарий диалога' : '1. Generate Script'}
                  </Button>
                ) : (
                  <>
                    <Button
                      onClick={() => onGeneratePodcastScript?.(activePodcastStyle, activePodcastFidelity)}
                      isLoading={isGeneratingScript}
                      variant="secondary"
                      size="lg"
                      disabled={isGeneratingAudio}
                      className="w-full min-h-[44px]"
                    >
                      {language === 'Russian' ? 'Пересоздать сценарий' : 'Regenerate Script'}
                    </Button>
                    <Button
                      onClick={onGeneratePodcastAudio}
                      isLoading={isGeneratingAudio}
                      variant="primary"
                      size="lg"
                      disabled={!currentResult?.podcastScript || isGeneratingAudio}
                      icon={<Sparkles className="w-4 h-4" />}
                      className="w-full min-h-[44px]"
                    >
                      {language === 'Russian' ? '2. Озвучить диалог (Аудио)' : '2. Generate Audio'}
                    </Button>
                  </>
                )}
              </div>
            )}
          </div>
        ) : viewMode === 'generate' ? (
          <div className="max-w-[760px] mx-auto space-y-6 w-full animate-tab-enter">
            <div className="bg-[var(--bg-surface)] p-4 sm:p-6 rounded-[14px] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] space-y-4">
              <h3 className="font-display text-base font-semibold text-[var(--text-primary)] flex items-center gap-2">
                <Sparkles className="w-4 h-4" style={{ color: 'var(--section-accent)' }} />
                <span>{t.generateContentTitle}</span>
              </h3>
              <textarea
                value={contentGenerationPrompt}
                onChange={(e) => setContentGenerationPrompt(e.target.value)}
                rows={4}
                className={`w-full p-3.5 rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-raised)] ${isMobile ? 'text-base' : 'text-sm'} text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[var(--section-accent)]`}
                placeholder={t.generateContentPlaceholder}
              />
              <div className="flex justify-end">
                <Button
                  onClick={generateContentHandler}
                  isLoading={isGeneratingContent}
                  disabled={!contentGenerationPrompt.trim()}
                  icon={<Sparkles className="w-4 h-4" />}
                  className={isMobile ? 'w-full min-h-[44px]' : ''}
                >
                  {t.generateContentButton}
                </Button>
              </div>
            </div>
            {displayedContent && (
              <div className="pt-2">
                <h4 className="text-[11px] font-mono uppercase tracking-[0.08em] text-[var(--text-subtle)] mb-3">
                  {t.generatedOutput}
                </h4>
                <div className="fluid-prose text-[var(--text-primary)] whitespace-pre-wrap wrap-anywhere">
                  {displayedContent}
                </div>
              </div>
            )}
          </div>
        ) : viewMode === 'summary' ? (
          <div className="max-w-[760px] mx-auto space-y-6 w-full animate-tab-enter">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { type: SummaryType.BULLET_POINTS, label: t.summaryBulletPoints },
                  { type: SummaryType.PARAGRAPH, label: t.summaryParagraph },
                  { type: SummaryType.SHORT, label: t.summaryShort },
                ].map((item) => (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => {
                      setSummaryType(item.type);
                      generateSummaryHandler(item.type);
                    }}
                    className={`px-3.5 ${isMobile ? 'min-h-[40px]' : 'py-1.5'} rounded-full text-xs font-medium transition-all duration-150 ${
                      summaryType === item.type
                        ? 'text-[#121110] font-semibold shadow-sm'
                        : 'bg-[var(--bg-raised)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)]'
                    }`}
                    style={
                      summaryType === item.type
                        ? { backgroundColor: 'var(--section-accent-solid)' }
                        : undefined
                    }
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <Button variant="secondary" onClick={() => generateSummaryHandler()} isLoading={isGeneratingSummary} className={isMobile ? 'w-full min-h-[44px]' : '!py-1.5 !px-3 !text-xs'}>
                {t.regenerateSummary}
              </Button>
            </div>
            <div className="fluid-prose text-[var(--text-primary)] whitespace-pre-wrap wrap-anywhere">
              {displayedContent}
            </div>
          </div>
        ) : viewMode === 'canvas' ? (
          <CanvasView
            items={canvasItems}
            onAddItem={(type) =>
              setCanvasItems((prev) => [...prev, { id: Date.now().toString(), type, content: 'New Item', x: 150, y: 150, width: 200 }])
            }
            onRemoveItem={(id) => setCanvasItems((prev) => prev.filter((i) => i.id !== id))}
            onUpdateItem={(updated) => setCanvasItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))}
          />
        ) : viewMode === 'graph' ? (
          currentResult?.knowledgeGraph && currentResult.knowledgeGraph.nodes?.length > 0 ? (
            <KnowledgeGraph data={currentResult.knowledgeGraph} />
          ) : (
            <div className="h-full flex flex-col items-center justify-center gap-3 text-center p-8 animate-tab-enter">
              <p className="text-[var(--text-muted)] text-sm">
                {language === 'Russian' ? 'Граф знаний пока пуст.' : 'No knowledge graph generated yet.'}
              </p>
              <Button onClick={generateGraphHandler} isLoading={isGeneratingGraph}>
                {language === 'Russian' ? 'Построить граф' : 'Generate Graph'}
              </Button>
            </div>
          )
        ) : viewMode === 'analytics' ? (
          currentResult?.structuredDataOutput && currentResult.structuredDataOutput.length > 0 ? (
            <AnalyticsDashboard data={currentResult.structuredDataOutput} />
          ) : (
            <div className="h-full flex flex-col items-center justify-center gap-3 text-center p-8 animate-tab-enter">
              <p className="text-[var(--text-muted)] text-sm">
                {language === 'Russian' ? 'Таблицы или структурированные поля не найдены.' : 'No structured tables or form fields found.'}
              </p>
              <Button onClick={extractStructuredDataHandler} isLoading={isGeneratingStructuredData}>
                {language === 'Russian' ? 'Повторить анализ' : 'Retry Extraction'}
              </Button>
            </div>
          )
        ) : viewMode === 'insights' ? (
          <div className="max-w-[760px] mx-auto space-y-5 w-full animate-tab-enter">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-hairline)]">
              <h3 className="font-display text-base font-semibold text-[var(--text-primary)] flex items-center gap-2">
                <Lightbulb className="w-4 h-4" style={{ color: 'var(--section-accent)' }} />
                <span>{t.keyInsightsTitle}</span>
              </h3>
              <Button variant="secondary" onClick={extractInsightsHandler} isLoading={isExtractingInsights} className="!py-1.5 !px-3 !text-xs">
                {currentResult?.keyInsights?.length ? (language === 'Russian' ? 'Обновить' : 'Regenerate') : t.keyInsights}
              </Button>
            </div>
            {currentResult?.keyInsights && currentResult.keyInsights.length > 0 ? (
              <div className="space-y-3">
                {currentResult.keyInsights.map((insight, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-[14px] bg-[var(--bg-surface)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">{insight.title}</h4>
                      <span
                        className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full font-semibold ${
                          insight.importance === 'HIGH'
                            ? 'bg-red-500/15 text-red-500'
                            : insight.importance === 'MEDIUM'
                            ? ''
                            : 'bg-[var(--bg-raised)] text-[var(--text-muted)]'
                        }`}
                        style={
                          insight.importance === 'MEDIUM'
                            ? { backgroundColor: 'var(--section-tint)', color: 'var(--section-accent)' }
                            : undefined
                        }
                      >
                        {insight.importance}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--text-muted)] leading-relaxed">{insight.summary}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-16 flex flex-col items-center justify-center gap-3 text-center">
                <p className="text-[var(--text-muted)] text-sm">
                  {language === 'Russian' ? 'Ключевые инсайты пока не извлечены.' : 'No key insights extracted yet.'}
                </p>
                <Button onClick={extractInsightsHandler} isLoading={isExtractingInsights}>
                  {t.keyInsights}
                </Button>
              </div>
            )}
          </div>
        ) : viewMode === 'comparison' ? (
          <div className="max-w-[820px] mx-auto space-y-5 w-full animate-tab-enter">
            {!canCompare ? (
              <div className="py-16 flex flex-col items-center justify-center gap-3 text-center">
                <GitCompare className="w-8 h-8 text-[var(--text-subtle)]" />
                <p className="text-[var(--text-muted)] text-sm max-w-md">
                  {language === 'Russian'
                    ? 'Загрузите и извлеките минимум 2 документа, чтобы сравнить их.'
                    : 'Upload and extract at least 2 documents to compare them.'}
                </p>
              </div>
            ) : (
              <>
                <div className="bg-[var(--bg-surface)] p-4 rounded-[14px] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <StudioSelect
                        label={language === 'Russian' ? 'Документ A' : 'Document A'}
                        value={String(compareDoc1Index)}
                        onChange={(val) => setCompareDoc1Index(Number(val))}
                        compact
                        options={allExtractedResults.map((doc, idx) => ({
                          value: String(idx),
                          label: `${idx + 1}. ${doc.fileName || `${t.doc} ${idx + 1}`}`,
                        }))}
                      />
                      <StudioSelect
                        label={language === 'Russian' ? 'Документ B' : 'Document B'}
                        value={String(compareDoc2Index)}
                        onChange={(val) => setCompareDoc2Index(Number(val))}
                        compact
                        options={allExtractedResults.map((doc, idx) => ({
                          value: String(idx),
                          label: `${idx + 1}. ${doc.fileName || `${t.doc} ${idx + 1}`}`,
                        }))}
                      />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-1 bg-[var(--bg-raised)] border border-[var(--border-hairline)] p-0.5 rounded-full">
                      <button
                        type="button"
                        onClick={() => setCompareTab('ai')}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-150 ${
                          compareTab === 'ai'
                            ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {language === 'Russian' ? 'AI-анализ' : 'AI Comparison'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCompareTab('diff')}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-150 ${
                          compareTab === 'diff'
                            ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {language === 'Russian' ? 'Пословный Diff' : 'Word Diff'}
                      </button>
                    </div>
                    <Button
                      onClick={compareDocumentsHandler}
                      isLoading={isComparingDocuments}
                      disabled={compareDoc1Index === compareDoc2Index}
                      className="!py-1.5 !px-3 !text-xs"
                      icon={<GitCompare className="w-3.5 h-3.5" />}
                    >
                      {currentResult?.comparisonOutput ? (language === 'Russian' ? 'Сравнить снова' : 'Re-compare') : t.comparison}
                    </Button>
                  </div>
                </div>

                {compareTab === 'diff' ? (
                  <div className="min-h-[320px] max-h-[540px]">
                    <DiffViewer
                      text1={allExtractedResults[compareDoc1Index]?.text || ''}
                      text2={allExtractedResults[compareDoc2Index]?.text || ''}
                    />
                  </div>
                ) : currentResult?.comparisonOutput ? (
                  <article className="fluid-prose text-[var(--text-primary)] whitespace-pre-wrap wrap-anywhere">
                    {currentResult.comparisonOutput}
                  </article>
                ) : (
                  <div className="py-12 text-center text-sm text-[var(--text-muted)]">
                    {language === 'Russian'
                      ? 'Выберите два документа и нажмите «Сравнение».'
                      : 'Select two documents above and click Compare.'}
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <article className="max-w-[760px] mx-auto w-full min-w-0 animate-tab-enter space-y-4">
            {displayedContent && (
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  {currentResult?.fileName && (
                    <span className="studio-telemetry-pill max-w-[180px]">
                      <span className="truncate">{currentResult.fileName}</span>
                    </span>
                  )}
                  <span className="studio-telemetry-pill tabular-nums">
                    {displayedContent.trim().split(/\s+/).filter(Boolean).length}{' '}
                    {language === 'Russian' ? 'слов' : 'words'}
                  </span>
                  <span className="studio-telemetry-pill tabular-nums">
                    ~{Math.max(1, Math.round(displayedContent.trim().split(/\s+/).filter(Boolean).length / 180))}{' '}
                    {language === 'Russian' ? 'мин чтения' : 'min read'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setViewMode('script')}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold transition-all duration-150 hover:brightness-105 active:scale-[0.97]"
                  style={{
                    backgroundColor: 'var(--accent-podcast-tint)',
                    color: 'var(--accent-podcast)',
                    border: '1px solid rgba(47, 191, 143, 0.3)',
                  }}
                >
                  <Headphones className="w-3 h-3 flex-shrink-0" />
                  <span>{currentResult?.audioUrl ? (language === 'Russian' ? 'Слушать подкаст' : 'Listen Podcast') : (language === 'Russian' ? 'В подкаст-студию' : 'Podcast Studio')}</span>
                </button>
              </div>
            )}
            <pre className="whitespace-pre-wrap wrap-anywhere font-sans fluid-prose text-[var(--text-primary)] max-w-full overflow-x-auto">
              {displayedContent}
            </pre>
          </article>
        )}
      </div>

      {/* Chat Overlay (Violet section accent) */}
      {viewMode === 'chat' && (
        <div
          data-section="chat"
          className="absolute inset-0 bg-[var(--bg-base)] z-30 flex flex-col min-h-0 max-w-full animate-tab-enter"
        >
          <div className="h-12 px-4 sm:px-5 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] flex justify-between items-center flex-shrink-0">
            <h3 className="font-display font-semibold flex items-center gap-2 text-sm text-[var(--text-primary)] truncate">
              <MessageSquare className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent-chat)' }} />
              <span className="truncate">{t.chatTitle}</span>
            </h3>
            <button
              type="button"
              onClick={() => setViewMode('text')}
              className={`${isMobile ? 'min-w-[44px] min-h-[44px]' : 'p-1.5'} flex items-center justify-center hover:bg-[var(--bg-raised)] rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors`}
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 custom-scrollbar min-h-0">
            <div className="max-w-[760px] mx-auto space-y-4">
              {chatHistory.length === 0 && (
                <div className="flex flex-col items-center justify-center text-center py-12 gap-3">
                  <EmptyChatIllustration />
                  <p className="text-[var(--text-muted)] text-sm max-w-xs leading-relaxed">{t.chatWelcome}</p>
                </div>
              )}
              {chatHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`px-4 py-3 rounded-[14px] max-w-[85%] text-sm leading-relaxed wrap-anywhere ${
                      msg.role === 'user'
                        ? 'text-[#121110] font-medium shadow-[var(--shadow-card)]'
                        : 'bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] shadow-[var(--shadow-card)]'
                    }`}
                    style={msg.role === 'user' ? { backgroundColor: 'var(--accent-chat-solid)' } : undefined}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
          </div>
          <div className="p-3 sm:p-4 bg-[var(--bg-surface)] border-t border-[var(--border-hairline)] flex-shrink-0">
            <div className="max-w-[760px] mx-auto flex gap-2 items-center">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                className={`flex-1 min-w-0 px-3.5 ${isMobile ? 'min-h-[44px] text-base' : 'py-2.5 text-sm'} border border-[var(--border-hairline)] rounded-[8px] bg-[var(--bg-raised)] focus:outline-none focus:border-[var(--accent-chat)] text-[var(--text-primary)] placeholder:text-[var(--text-subtle)]`}
                placeholder={t.chatPlaceholder}
              />
              <Button
                onClick={handleSendMessage}
                isLoading={isSendingMessage}
                icon={<Send className="w-4 h-4" />}
                className={isMobile ? 'min-w-[44px] min-h-[44px]' : ''}
              />
            </div>
          </div>
        </div>
      )}

      {/* Tools Panel Overlay */}
      <ToolsPanel
        isOpen={showToolsPanel}
        onClose={() => setShowToolsPanel(false)}
        onSelectTool={(tool) => {
          setViewMode(tool);
          setShowToolsPanel(false);
        }}
        currentViewMode={viewMode}
        language={language}
        currentResult={currentResult}
        activeContent={activeContent}
        onGenerateSummary={() => generateSummaryHandler()}
        onGenerateEntities={extractEntitiesHandler}
        onGenerateQuiz={generateQuizHandler}
        onGenerateMindMap={generateMindMapHandler}
        onGenerateStructuredData={extractStructuredDataHandler}
        onGenerateSentiment={analyzeSentimentHandler}
        onGenerateCodeSnippets={extractCodeSnippetsHandler}
        onGenerateGraph={generateGraphHandler}
        onExtractInsights={extractInsightsHandler}
        onCompareDocuments={compareDocumentsHandler}
        isGeneratingContent={isGeneratingContent}
        isGeneratingSummary={isGeneratingSummary}
        isGeneratingEntities={isGeneratingEntities}
        isGeneratingQuiz={isGeneratingQuiz}
        isSimplifying={isSimplifying}
        isGeneratingMindMap={isGeneratingMindMap}
        isGeneratingStructuredData={isGeneratingStructuredData}
        isGeneratingSentiment={isGeneratingSentiment}
        isGeneratingCodeSnippets={isGeneratingCodeSnippets}
        isExtractingInsights={isExtractingInsights}
        isComparingDocuments={isComparingDocuments}
        isGeneratingGraph={isGeneratingGraph}
        canCompare={canCompare}
        showSimplified={showSimplified}
        onToggleShowSimplified={handleToggleSimplified}
      />
    </div>
  );
};
