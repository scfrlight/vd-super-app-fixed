import React from 'react';
import {
  X,
  ListChecks,
  Tags,
  Brain,
  Network,
  Activity,
  FileCode,
  Zap,
  Headphones,
  LayoutGrid,
  Share2,
  BarChart,
  Sparkles,
  Loader2,
  Lightbulb,
  GitCompare,
} from './Icons';
import { Language, translations } from '../utils/translations';
import { ContentViewMode, SingleFileExtractionResult } from '../types';

interface ToolCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
  isActive: boolean;
  isLoading?: boolean;
  isGenerated?: boolean;
  isDisabled?: boolean;
}

const ToolCard: React.FC<ToolCardProps> = ({
  icon,
  title,
  description,
  onClick,
  isActive,
  isLoading,
  isGenerated,
  isDisabled,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isDisabled || isLoading}
      className={`flex items-start gap-3.5 p-4 rounded-[14px] border transition-all duration-150 ease-out text-left relative hover:-translate-y-[1px] active:scale-[0.98] disabled:hover:translate-y-0 ${
        isActive
          ? 'bg-[var(--section-tint)] border-[var(--section-accent)] text-[var(--text-primary)] shadow-[var(--shadow-card)]'
          : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--bg-raised)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)]'
      } ${isDisabled ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <div
        className={`p-2.5 rounded-[10px] border flex-shrink-0 ${
          isActive
            ? 'text-[#121110] border-transparent'
            : 'bg-[var(--bg-raised)] border-[var(--border-hairline)] text-[var(--text-muted)]'
        }`}
        style={isActive ? { backgroundColor: 'var(--section-accent-solid)' } : undefined}
      >
        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-display font-semibold text-sm truncate">{title}</h4>
          {isGenerated && (
            <span className="text-[11px] font-mono flex-shrink-0" style={{ color: 'var(--accent-podcast)' }}>
              Готово
            </span>
          )}
        </div>
        <p className="text-xs mt-1 text-[var(--text-muted)] leading-relaxed">{description}</p>
      </div>
    </button>
  );
};

interface ToolsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTool: (mode: ContentViewMode) => void;
  currentViewMode: ContentViewMode;
  language: Language;
  currentResult: SingleFileExtractionResult | null;
  activeContent: string;

  onGenerateSummary?: () => void;
  onGenerateEntities?: () => void;
  onGenerateQuiz?: () => void;
  onGenerateMindMap?: () => void;
  onGenerateStructuredData?: () => void;
  onGenerateSentiment?: () => void;
  onGenerateCodeSnippets?: () => void;
  onGenerateGraph?: () => void;
  onExtractInsights?: () => void;
  onCompareDocuments?: () => void;

  isGeneratingContent: boolean;
  isGeneratingSummary: boolean;
  isGeneratingEntities: boolean;
  isGeneratingQuiz: boolean;
  isSimplifying: boolean;
  isGeneratingMindMap: boolean;
  isGeneratingStructuredData: boolean;
  isGeneratingSentiment: boolean;
  isGeneratingCodeSnippets: boolean;
  isExtractingInsights: boolean;
  isComparingDocuments: boolean;
  isGeneratingGraph: boolean;
  canCompare: boolean;
  showSimplified: boolean;
  onToggleShowSimplified: () => void;
}

export const ToolsPanel: React.FC<ToolsPanelProps> = ({
  isOpen,
  onClose,
  onSelectTool,
  currentViewMode,
  language,
  currentResult,
  activeContent,
  onGenerateSummary,
  onGenerateEntities,
  onGenerateQuiz,
  onGenerateMindMap,
  onGenerateStructuredData,
  onGenerateSentiment,
  onGenerateCodeSnippets,
  onGenerateGraph,
  onExtractInsights,
  onCompareDocuments,
  isGeneratingContent,
  isGeneratingSummary,
  isGeneratingEntities,
  isGeneratingQuiz,
  isSimplifying,
  isGeneratingMindMap,
  isGeneratingStructuredData,
  isGeneratingSentiment,
  isGeneratingCodeSnippets,
  isExtractingInsights,
  isComparingDocuments,
  isGeneratingGraph,
  canCompare,
  showSimplified,
  onToggleShowSimplified,
}) => {
  if (!isOpen) return null;
  const t = translations[language];
  const hasContent = !!activeContent;

  const handleToolClick = (mode: ContentViewMode, generator?: () => void, isGenerated?: boolean) => {
    if (generator && !isGenerated) {
      generator();
    }
    onSelectTool(mode);
  };

  const handleSimplifyClick = () => {
    onToggleShowSimplified();
    onSelectTool('text');
  };

  return (
    <div
      className="fixed inset-0 z-[90] bg-[var(--bg-base)] studio-atmosphere w-full h-[100dvh] flex flex-col overflow-hidden animate-tab-enter"
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)', paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="h-[52px] px-4 sm:px-6 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-between flex-shrink-0">
        <h3 className="font-display font-semibold text-sm flex items-center gap-2 text-[var(--text-primary)] truncate">
          <LayoutGrid className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--section-accent)' }} />
          <span className="truncate">{t.moreTools}</span>
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-[var(--bg-raised)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors flex-shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-10 custom-scrollbar min-h-0">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <ToolCard
            icon={<Headphones className="w-4 h-4" />}
            title={language === 'Russian' ? 'Подкаст (2 ведущих)' : 'Podcast (2 Hosts)'}
            description={language === 'Russian' ? 'Создать диалог и аудио между двумя персонами.' : 'Create a two-person dialogue script and audio.'}
            onClick={() => onSelectTool('script')}
            isActive={currentViewMode === 'script'}
            isGenerated={!!currentResult?.podcastScript}
            isDisabled={!hasContent}
          />
          <ToolCard
            icon={<ListChecks className="w-4 h-4" />}
            title={t.summary}
            description={language === 'Russian' ? 'Сгенерировать краткую выжимку текста.' : 'Generate a concise summary.'}
            onClick={() => handleToolClick('summary', onGenerateSummary, !!currentResult?.summaryText)}
            isActive={currentViewMode === 'summary'}
            isLoading={isGeneratingSummary}
            isGenerated={!!currentResult?.summaryText}
            isDisabled={!hasContent}
          />
          <ToolCard
            icon={<Lightbulb className="w-4 h-4" />}
            title={t.keyInsights}
            description={language === 'Russian' ? 'Выделить главные выводы и идеи.' : 'Extract key takeaways and insights.'}
            onClick={() => handleToolClick('insights', onExtractInsights, !!currentResult?.keyInsights?.length)}
            isActive={currentViewMode === 'insights'}
            isLoading={isExtractingInsights}
            isGenerated={!!currentResult?.keyInsights?.length}
            isDisabled={!hasContent}
          />
          <ToolCard
            icon={<GitCompare className="w-4 h-4" />}
            title={t.comparison}
            description={
              canCompare
                ? language === 'Russian'
                  ? 'Сравнить два загруженных документа.'
                  : 'Compare two extracted documents.'
                : language === 'Russian'
                ? 'Загрузите и извлеките 2+ файла для сравнения.'
                : 'Extract 2+ documents to enable comparison.'
            }
            onClick={() => handleToolClick('comparison', onCompareDocuments, !!currentResult?.comparisonOutput)}
            isActive={currentViewMode === 'comparison'}
            isLoading={isComparingDocuments}
            isGenerated={!!currentResult?.comparisonOutput}
            isDisabled={!hasContent || !canCompare}
          />
          <ToolCard
            icon={<Zap className="w-4 h-4" />}
            title={t.simplifyText}
            description={language === 'Russian' ? 'Объяснить простыми словами.' : "Explain Like I'm 5."}
            onClick={handleSimplifyClick}
            isActive={showSimplified}
            isLoading={isSimplifying}
            isGenerated={!!currentResult?.simplifiedText}
            isDisabled={!hasContent}
          />
          <ToolCard
            icon={<Sparkles className="w-4 h-4" />}
            title={t.generateContent}
            description={language === 'Russian' ? 'Создать новый текст по запросу.' : 'Create new content from prompt.'}
            onClick={() => onSelectTool('generate')}
            isActive={currentViewMode === 'generate'}
            isLoading={isGeneratingContent}
            isGenerated={!!currentResult?.generatedContent}
            isDisabled={!hasContent}
          />
          <ToolCard
            icon={<Tags className="w-4 h-4" />}
            title={t.entities}
            description={language === 'Russian' ? 'Извлечь ключевые сущности (JSON).' : 'Extract key entities (JSON).'}
            onClick={() => handleToolClick('entities', onGenerateEntities, !!currentResult?.entitiesText)}
            isActive={currentViewMode === 'entities'}
            isLoading={isGeneratingEntities}
            isGenerated={!!currentResult?.entitiesText}
            isDisabled={!hasContent}
          />
          <ToolCard
            icon={<Brain className="w-4 h-4" />}
            title={t.quiz}
            description={language === 'Russian' ? 'Создать тест или викторину.' : 'Generate a quiz.'}
            onClick={() => handleToolClick('quiz', onGenerateQuiz, !!currentResult?.quizText)}
            isActive={currentViewMode === 'quiz'}
            isLoading={isGeneratingQuiz}
            isGenerated={!!currentResult?.quizText}
            isDisabled={!hasContent}
          />
          <ToolCard
            icon={<Network className="w-4 h-4" />}
            title={t.mindMap}
            description={language === 'Russian' ? 'Создать интеллект-карту Mermaid.js.' : 'Generate Mermaid.js mind map.'}
            onClick={() => handleToolClick('mindmap', onGenerateMindMap, !!currentResult?.mindMapCode)}
            isActive={currentViewMode === 'mindmap'}
            isLoading={isGeneratingMindMap}
            isGenerated={!!currentResult?.mindMapCode}
            isDisabled={!hasContent}
          />
          <ToolCard
            icon={<BarChart className="w-4 h-4" />}
            title={t.structuredData}
            description={language === 'Russian' ? 'Извлечь таблицы и поля форм.' : 'Extract tables and forms.'}
            onClick={() => handleToolClick('analytics', onGenerateStructuredData, !!currentResult?.structuredDataOutput)}
            isActive={currentViewMode === 'analytics'}
            isLoading={isGeneratingStructuredData}
            isGenerated={!!currentResult?.structuredDataOutput}
            isDisabled={!hasContent}
          />
          <ToolCard
            icon={<Share2 className="w-4 h-4" />}
            title="Knowledge Graph"
            description={language === 'Russian' ? 'Визуализировать связи в тексте.' : 'Visualize relationships.'}
            onClick={() => handleToolClick('graph', onGenerateGraph, !!currentResult?.knowledgeGraph)}
            isActive={currentViewMode === 'graph'}
            isLoading={isGeneratingGraph}
            isGenerated={!!currentResult?.knowledgeGraph}
            isDisabled={!hasContent}
          />
          <ToolCard
            icon={<Activity className="w-4 h-4" />}
            title={t.sentimentAnalysis}
            description={language === 'Russian' ? 'Определить тональность и эмоции.' : 'Analyze sentiment and tone.'}
            onClick={() => handleToolClick('sentiment', onGenerateSentiment, !!currentResult?.sentimentAnalysis)}
            isActive={currentViewMode === 'sentiment'}
            isLoading={isGeneratingSentiment}
            isGenerated={!!currentResult?.sentimentAnalysis}
            isDisabled={!hasContent}
          />
          <ToolCard
            icon={<FileCode className="w-4 h-4" />}
            title={t.codeAnalysis}
            description={language === 'Russian' ? 'Найти и объяснить фрагменты кода.' : 'Identify and explain code snippets.'}
            onClick={() => handleToolClick('code', onGenerateCodeSnippets, !!currentResult?.codeSnippets)}
            isActive={currentViewMode === 'code'}
            isLoading={isGeneratingCodeSnippets}
            isGenerated={!!currentResult?.codeSnippets}
            isDisabled={!hasContent}
          />
        </div>
      </div>
    </div>
  );
};
