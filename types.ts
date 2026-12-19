

// @google/genai Coding Guideline: Export Language type
export type Language = 'English' | 'Russian' | 'Slovak';
export type PodcastLanguage = Language | 'Bilingual';

export enum AppStatus {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export type Theme = 'neo-glass' | 'midnight' | 'nature' | 'sunset' | 'luxury';

export type PodcastStyleId =
  | 'standard'
  | 'funny'
  | 'unhinged'
  | 'reproachful'
  | 'hardcore'
  | 'slang'
  | 'explicit'
  | 'training';

export type ImageDescriptionDepth = 'short' | 'normal' | 'detailed';

export type PodcastFidelityId = 'exact' | 'close' | 'balanced' | 'free' | 'training';

export interface ExtractionResult {
  text: string;
  confidence?: number;
}

export interface FileData {
  id: string;
  file: File;
  previewUrl: string;
  name: string;
  type: string;
  size: number;
}

export type InputTab = 'files' | 'mic' | 'youtube' | 'text';

export type OcrRecognitionLanguage = Language | 'Auto' | 'Spanish' | 'French' | 'German';

export type TranscriptionStyle = 'Literary' | 'Scientific' | 'Artistic' | 'Business' | 'Auto';
export type TranscriptionTone = 'Formal' | 'Informal' | 'Friendly' | 'Neutral' | 'Auto';
export type TranscriptionLength = 'Full' | 'Medium' | 'Short' | 'Auto';
export type TranscriptionComplexity = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert' | 'Auto';
export type TranscriptionFocus = 'Description' | 'Instruction' | 'Analysis' | 'Summary' | 'Auto';
export type TranscriptionPurpose = 'Explain' | 'Describe' | 'Convince' | 'Inform' | 'Auto';

export interface OcrSettings {
  language: OcrRecognitionLanguage;
  outputFormat: 'markdown' | 'text';
  ignoreHeadersFooters: boolean;
  trainingMode?: boolean;
  style: TranscriptionStyle;
  tone: TranscriptionTone;
  length: TranscriptionLength;
  complexity: TranscriptionComplexity;
  focus: TranscriptionFocus;
  purpose: TranscriptionPurpose;
}

export interface StructuredDataResponse {
  type: 'table' | 'form_field' | 'list' | 'other';
  data: Record<string, any>;
  rawText?: string;
}

export interface Entity {
  name: string;
  type: 'PERSON' | 'ORGANIZATION' | 'LOCATION' | 'DATE' | 'MONEY' | 'CONCEPT' | 'PRODUCT' | 'EVENT' | 'OTHER';
  mentions: string[];
}

export interface SentimentAnalysis {
  overallSentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL' | 'MIXED' | 'UNKNOWN';
  score: number;
  magnitude: number;
  sentences?: { text: string; sentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL'; score: number }[];
  dominantTone?: string;
}

export interface CodeSnippet {
  code: string;
  language: string;
  explanation: string;
  confidence?: number;
}

export interface KeyInsight {
  title: string;
  summary: string;
  importance: 'HIGH' | 'MEDIUM' | 'LOW';
  sourceSentences?: string[];
}

export enum SummaryType {
  BULLET_POINTS = 'bullet_points',
  PARAGRAPH = 'paragraph',
  SHORT = 'short',
  CUSTOM = 'custom',
}

export type ContentViewMode = 'text' | 'summary' | 'chat' | 'structuredData' | 'entities' | 'quiz' | 'mindmap' | 'sentiment' | 'code' | 'script' | 'generate' | 'insights' | 'comparison' | 'canvas' | 'graph' | 'analytics';

export interface EmailContent {
  sender?: string;
  recipient?: string;
  subject?: string;
  body: string;
  originalLanguage?: string;
}

export interface EmailReplyAnalysis {
  originalReply: string;
  improvedReply: string;
  suggestions: string[];
}

export enum EmailHandlingStep {
  CAPTURE_EMAIL_SCREEN = 'capture_email_screen',
  EXTRACTING_EMAIL_TEXT = 'extracting_email_text',
  DISPLAYING_EMAIL = 'displaying_email',
  READING_EMAIL = 'reading_email',
  RECORDING_REPLY = 'recording_reply',
  TRANSCRIBING_REPLY = 'transcribing_reply',
  ANALYZING_REPLY = 'analyzing_reply',
  DISPLAYING_REPLY = 'displaying_reply',
}

export interface GraphNode {
  id: string;
  label: string;
  type: string;
  group?: number;
  x?: number; // Added for layout
  y?: number; // Added for layout
}

export interface GraphEdge {
  source: string;
  target: string;
  relationship: string;
}

export interface KnowledgeGraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface SingleFileExtractionResult {
  fileId?: string;
  fileName?: string;
  text: string;
  sourceUrls: string[];
  podcastScript?: string | null;
  audioUrl?: string | null;
  translatedText?: string | null;
  ttsAudioUrl?: string | null;
  summaryText?: string | null;
  entitiesText?: string | null;
  quizText?: string | null;
  simplifiedText?: string | null;
  mindMapCode?: string | null;
  structuredDataOutput?: StructuredDataResponse[] | null;
  sentimentAnalysis?: SentimentAnalysis | null;
  codeSnippets?: CodeSnippet[] | null; 
  keyInsights?: KeyInsight[] | null; 
  generatedContent?: string | null; 
  comparisonOutput?: string | null; 
  knowledgeGraph?: KnowledgeGraphData | null;
}

export interface CanvasItem {
  id: string;
  type: 'text' | 'image' | 'note';
  content: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  color?: string;
}

export interface CustomVoice {
  id: string;
  name: string;
  gender: 'Male' | 'Female';
  audioBlob: Blob;
  previewUrl: string;
}