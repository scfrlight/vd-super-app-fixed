

export type Language = 'English' | 'Russian' | 'Slovak';

// Define the structure of a single language's translation object
export interface TranslationContent {
  title: string;
  poweredBy: string;
  heroTitle: string;
  heroSubtitle: string;
  tabFiles: string;
  tabMic: string;
  tabYoutube: string;
  tabText: string;
  clickToUpload: string;
  pasteHint: string; // NEW
  supportedFormats: string;
  maxFiles: string;
  takePhoto: string;
  pasteTip: string;
  aiPowered: string;
  smartDescription: string;
  smartDescriptionDesc: string;
  trainingMode: string;
  trainingModeDesc: string;
  extractTraining: string;

  micTitle: string;
  micDesc: string;
  startRecord: string;
  stopRecord: string;
  requestMic: string;
  transcribe: string;
  clearMic: string;
  recordedAudio: string;
  
  historyTitle: string;
  noHistory: string;
  viewHistory: string;
  clearHistory: string;
  load: string;

  ytTitle: string;
  ytDesc: string;
  ytPlaceholder: string;
  ytButton: string;
  ytProcessing: string;
  ytModalTitle: string;
  ytModalInstructions: string;
  ytModalInputPlaceholder: string;
  ytModalNotes: string;
  ytNote1: string;
  ytNote2: string;
  ytNote3: string;
  ytNoteMoreInfo: string;

  textInputTitle: string;
  textInputDesc: string;
  textInputPlaceholder: string;
  processText: string;
  clearText: string;

  filesLoaded: string;
  audioTranscribed: string;
  videoProcessed: string;
  changeInput: string;
  clearAll: string; 
  extractText: string;
  analyzeImage: string;
  extractAgain: string;
  analyzeAgain: string;
  transcribed: string;

  uploadedFiles: string;
  addPhoto: string;
  readyToExtract: string;
  readyToExtractDesc: string;
  sourceText: string;
  imageDesc: string;
  podcastScript: string;
  podcastLanguage: string; 
  translated: string;
  extractedContent: string;
  generatePodcast: string;
  generatingPodcast: string;
  playAudio: string;
  pauseAudio: string;
  settings: string;
  original: string;
  translate: string;
  download: string;
  copy: string;
  wordCount: string;
  doc: string;
  previousDocument: string;
  nextDocument: string;
  currentDocument: string; 
  willAppearHere: string;

  voiceSettings: string;
  voice: string;

  readAloud: string;
  smartTts: string;
  smartTtsDesc: string;
  generateAudio: string;
  cleaningText: string;
  generatingSpeech: string;
  ttsSettings: string;

  ocrSettingsTitle: string;
  ocrTargetLanguage: string;
  ocrAutoDetect: string;
  ocrOutputFormat: string;
  ocrCleaning: string;
  ocrIgnoreHeaders: string;
  ocrIgnoreHeadersDesc: string;
  
  // Smart Settings Labels
  smartSettingsTitle: string;
  stStyle: string;
  stTone: string;
  stLength: string;
  stComplexity: string;
  stFocus: string;
  stPurpose: string;

  // Smart Settings Options (Values) - NEW
  stOptLiterary: string;
  stOptScientific: string;
  stOptArtistic: string;
  stOptBusiness: string;
  stOptFormal: string;
  stOptInformal: string;
  stOptFriendly: string;
  stOptNeutral: string;
  stOptFull: string;
  stOptMedium: string;
  stOptShort: string;
  stOptBeginner: string;
  stOptIntermediate: string;
  stOptAdvanced: string;
  stOptExpert: string;
  stOptDescription: string;
  stOptInstruction: string;
  stOptAnalysis: string;
  stOptSummary: string;
  stOptExplain: string;
  stOptDescribe: string;
  stOptConvince: string;
  stOptInform: string;
  stOptAuto: string;

  summary: string;
  summaryTitle: string;
  chat: string;
  chatPlaceholder: string;
  send: string;
  generatingSummary: string;
  generateSummary: string;
  exportPdf: string;
  chatTitle: string;
  chatWelcome: string;
  thinking: string;
  summaryBulletPoints: string;
  summaryParagraph: string;
  summaryShort: string;
  summaryCustom: string;
  summarySettings: string;
  regenerateSummary: string;
  simplifyText: string;
  showOriginal: string;
  simplifiedVersion: string;
  simplifiedVersionDesc: string;
  structuredData: string;
  structuredDataTitle: string;
  sentimentAnalysis: string;
  sentimentAnalysisTitle: string;
  codeAnalysis: string;
  codeAnalysisTitle: string;
  entities: string;
  entitiesTitle: string;
  quiz: string;
  quizTitle: string;
  mindMap: string;
  mindMapTitle: string;
  
  // NEW AI Features (this turn)
  aiPersonaTitle: string;
  aiPersonaPlaceholder: string;
  aiPersonaDesc: string;
  generateContent: string;
  generateContentTitle: string;
  generateContentPlaceholder: string;
  generateContentButton: string;
  generatedOutput: string;
  keyInsights: string;
  keyInsightsTitle: string;
  comparison: string;
  comparisonTitle: string;
  loadMore: string;
  sources: string;
  groundingReferences: string;
  moreTools: string; 

  // Email Handling (NEW SECTION)
  emailHandling: string;
  emailHandlingTitle: string;
  emailHandlingDesc: string;
  ehCaptureScreen: string;
  ehAnalyzingEmail: string;
  ehDisplayingEmail: string;
  ehReadingEmail: string;
  ehRecordingReply: string;
  ehTranscribingReply: string;
  ehAnalyzingReply: string;
  ehDisplayingReply: string;
  ehReadEmail: string;
  ehReplyByVoice: string;
  ehStopRecording: string;
  ehAnalyzeReply: string;
  ehUseImproved: string;
  ehReRecord: string;
  ehSendEmail: string;
  ehClearAll: string;
  ehSender: string;
  ehRecipient: string;
  ehSubject: string;
  ehBody: string;
  ehOriginalEmail: string;
  ehTranslatedEmail: string;
  ehYourReply: string;
  ehImprovedReply: string;
  ehSuggestions: string; 
  ehNoSuggestions: string;
  ehPlaceholderReply: string;
  ehPermissionError: string;
  ehNoAudioDetected: string;

  // AI Lab (New Section)
  aiLabTitle: string;
  tabImage: string;
  tabVideo: string;
  tabThinking: string;
  imgPromptPlaceholder: string;
  imgGenerate: string;
  imgGenerating: string;
  imgEditTitle: string;
  imgEditPlaceholder: string;
  imgGenerateEdit: string;
  vidPromptPlaceholder: string;
  vidGenerate: string;
  vidGenerating: string;
  vidDisclaimer: string;
  vidEditTitle: string;
  vidEditPlaceholder: string;
  vidGenerateEdit: string;
  thinkPromptPlaceholder: string;
  thinkBudget: string;
  thinkGenerate: string;
  thinkGenerating: string;
  thinkOutput: string;

  // Header/App level
  help: string;
  lightMode: string;
  darkMode: string;
  
  // Safety
  safetyOn: string;
  safetyOff: string;
  
  // HELP CONTENT (New Section)
  helpContent: {
    helpTitle: string;
    overallAppDescription: string;
    howToStart: string;
    fileUploadHint: string;
    micInputHint: string;
    youtubeInputHint: string;
    textInputHint: string;
    extractionHint: string;
    documentNavigationHint: string;
    aiPersonaHint: string;
    summaryHint: string;
    chatHint: string;
    contentGenerationHint: string;
    keyInsightsHint: string;
    documentComparisonHint: string;
    structuredDataHint: string;
    sentimentAnalysisHint: string;
    codeAnalysisHint: string;
    podcastHint: string;
    readAloudHint: string;
    translationHint: string;
    downloadExportCopyHint: string;
    emailHandlingHint: string;
    ocrSettingsHint: string; 
  };

}

const english: TranslationContent = {
    title: "VD super APP",
    poweredBy: "AI-Powered",
    heroTitle: "Extract text from Docs & Images",
    heroSubtitle: "instantly with AI",
    
    // Tabs
    tabFiles: "Files & Camera",
    tabMic: "Microphone",
    tabYoutube: "YouTube",
    tabText: "Text Input",

    // File Uploader
    clickToUpload: "Click to upload or drag and drop",
    pasteHint: "or Paste (Ctrl+V)", // NEW
    supportedFormats: "PDF, Images, DOCX, PPTX, or TXT",
    maxFiles: "Max 10 files",
    takePhoto: "Take Photo",
    pasteTip: "Paste (Ctrl+V) images directly!",
    aiPowered: "AI-Powered",
    smartDescription: "Smart Image Description",
    smartDescriptionDesc: "Get a detailed AI description of the image content instead of just raw text.",
    trainingMode: "Training Mode",
    trainingModeDesc: "Structure extracted material for memorization & guided podcast training.",
    extractTraining: "Extract (Training Mode)",

    // Mic
    micTitle: "Audio Input",
    micDesc: "Record your voice to generate text for transcription, translation, or podcast creation.",
    startRecord: "Start Recording",
    stopRecord: "Stop Recording",
    requestMic: "Requesting Mic...",
    transcribe: "Transcribe Audio",
    clearMic: "Clear Audio Input",
    recordedAudio: "Recorded Audio",
    
    // History
    historyTitle: "Transcription History",
    noHistory: "No history found.",
    viewHistory: "History",
    clearHistory: "Clear History",
    load: "Load",

    // YouTube
    ytTitle: "YouTube Transcription",
    ytDesc: "Paste a YouTube link OR enter a Video Title to extract the content.",
    ytPlaceholder: "Paste link or enter video title...",
    ytButton: "Find & Extract Text",
    ytProcessing: "Searching & Processing...",

    // YouTube Modal specific
    ytModalTitle: "YouTube Video URL",
    ytModalInstructions: "To use a YouTube video as a source, paste its URL below.",
    ytModalInputPlaceholder: "Paste YouTube video URL*",
    ytModalNotes: "Notes",
    ytNote1: "Only the transcript will be imported.",
    ytNote2: "Only public YouTube videos are supported.",
    ytNote3: "Recently uploaded videos may not be available for import.",
    ytNoteMoreInfo: "More on common reasons for upload failures...",

    // Text Input specific
    textInputTitle: "Plain Text Input",
    textInputDesc: "Paste or type any text to process it. You can then translate it or generate a podcast script.",
    textInputPlaceholder: "Enter or paste your text here...",
    processText: "Process Text",
    clearText: "Clear Text Input",

    // Actions
    filesLoaded: "Files Loaded",
    audioTranscribed: "Audio Transcribed",
    videoProcessed: "Video Processed",
    changeInput: "Change Input",
    clearAll: "Clear All", // NEW
    extractText: "Extract Text",
    analyzeImage: "Analyze Image",
    extractAgain: "Extract Again",
    analyzeAgain: "Analyze Again",
    transcribed: "Transcribed",

    // Results
    uploadedFiles: "Uploaded Files",
    addPhoto: "Add Photo",
    readyToExtract: "Ready to Extract",
    readyToExtractDesc: "Upload a document, take a photo, or paste a link to begin.",
    sourceText: "Source Text",
    imageDesc: "Image Description",
    podcastScript: "Podcast Script",
    podcastLanguage: "Podcast Language", // NEW
    translated: "Translated",
    extractedContent: "Extracted Content",
    generatePodcast: "Generate Podcast",
    generatingPodcast: "Generating Podcast...",
    playAudio: "Play Audio",
    pauseAudio: "Pause Audio",
    settings: "Settings",
    original: "Original",
    translate: "Translate",
    download: "Download",
    copy: "Copy",
    wordCount: "Word Count",
    doc: "Doc",
    previousDocument: "Previous Document",
    nextDocument: "Next Document",
    currentDocument: "Current Document", // NEW
    willAppearHere: "will appear here...",

    // Voice Settings
    voiceSettings: "Podcast Voice Settings",
    voice: "Voice",

    // TTS
    readAloud: "Read Aloud",
    smartTts: "Smart Text-to-Speech",
    smartTtsDesc: "Intelligently skips headers, footers, and page numbers for a natural listening experience.",
    generateAudio: "Generate Audio",
    cleaningText: "Cleaning text...",
    generatingSpeech: "Generating Speech...",
    ttsSettings: "TTS Settings",

    // OCR Settings
    ocrSettingsTitle: "OCR Configuration",
    ocrTargetLanguage: "Force Output Language",
    ocrAutoDetect: "Auto Detect",
    ocrOutputFormat: "Output Format",
    ocrCleaning: "Text Cleaning",
    ocrIgnoreHeaders: "Ignore Headers & Footers",
    ocrIgnoreHeadersDesc: "Skip page numbers and recurring headers for cleaner text.",

    // Smart Settings
    smartSettingsTitle: "Smart Transcription",
    stStyle: "Style",
    stTone: "Tone",
    stLength: "Length",
    stComplexity: "Complexity",
    stFocus: "Focus",
    stPurpose: "Purpose",

    // Smart Settings Options
    stOptLiterary: "Literary",
    stOptScientific: "Scientific",
    stOptArtistic: "Artistic",
    stOptBusiness: "Business",
    stOptFormal: "Formal",
    stOptInformal: "Informal",
    stOptFriendly: "Friendly",
    stOptNeutral: "Neutral",
    stOptFull: "Full",
    stOptMedium: "Medium",
    stOptShort: "Short",
    stOptBeginner: "Beginner",
    stOptIntermediate: "Intermediate",
    stOptAdvanced: "Advanced",
    stOptExpert: "Expert",
    stOptDescription: "Description",
    stOptInstruction: "Instruction",
    stOptAnalysis: "Analysis",
    stOptSummary: "Summary",
    stOptExplain: "Explain",
    stOptDescribe: "Describe",
    stOptConvince: "Convince",
    stOptInform: "Inform",
    stOptAuto: "Auto",

    // AI Features (Existing & New)
    summary: "Summary",
    summaryTitle: "Document Summary",
    chat: "Chat",
    chatPlaceholder: "Ask a question about this document...",
    send: "Send",
    generatingSummary: "Generating summary...",
    generateSummary: "Generate Summary",
    exportPdf: "Export PDF",
    chatTitle: "Chat with Document",
    chatWelcome: "Ask me anything about the extracted text!",
    thinking: "Thinking...",
    // Dynamic summarization options
    summaryBulletPoints: "Bullet Points",
    summaryParagraph: "Paragraph",
    summaryShort: "Short",
    summaryCustom: "Custom",
    summarySettings: "Summary Settings",
    regenerateSummary: "Regenerate Summary",
    simplifyText: "Simplify Text",
    showOriginal: "Show Original",
    simplifiedVersion: "Simplified Version",
    simplifiedVersionDesc: "This is an AI-generated simplified version of the text (Explain Like I'm 5). Toggle to see the original.",
    // Structured Data
    structuredData: "Structured Data",
    structuredDataTitle: "Structured Data (Tables/Forms)",
    // Sentiment Analysis
    sentimentAnalysis: "Sentiment Analysis",
    sentimentAnalysisTitle: "Sentiment & Tone Analysis",
    // Code Snippets
    codeAnalysis: "Code Analysis",
    codeAnalysisTitle: "Code Snippets",
    // Entities
    entities: "Entities",
    entitiesTitle: "Extracted Entities (JSON)",
    // Quiz
    quiz: "Quiz",
    quizTitle: "Generated Quiz",
    // Mind Map
    mindMap: "Mind Map",
    mindMapTitle: "Mind Map Code (Mermaid)",

    // NEW AI Features (this turn)
    // Feature 11: AI Persona / System Instruction
    aiPersonaTitle: "AI Persona / System Instruction",
    aiPersonaPlaceholder: "e.g., Act as a legal expert. Only provide answers that are highly relevant to legal contexts.",
    aiPersonaDesc: "Tailors AI responses for chat, summarization, and content generation.",
    // Feature 12: Content Generation
    generateContent: "Generate",
    generateContentTitle: "AI Content Generation",
    generateContentPlaceholder: "Describe what you want to generate based on the document...",
    generateContentButton: "Generate Content",
    generatedOutput: "Generated Output",
    // Feature 14: Key Insights
    keyInsights: "Key Insights",
    keyInsightsTitle: "Key Insights",
    // Feature 15: Comparison
    comparison: "Comparison",
    comparisonTitle: "Document Comparison",
    loadMore: "Load More",
    sources: "Sources",
    groundingReferences: "Grounding References",
    moreTools: "More Tools", // NEW

    // Email Handling (NEW SECTION)
    emailHandling: "Email Handling",
    emailHandlingTitle: "Email Handler",
    emailHandlingDesc: "Capture email screenshots, extract text, listen to them, and dictate replies.",
    ehCaptureScreen: "Capture Email",
    ehAnalyzingEmail: "Analyzing Email...",
    ehDisplayingEmail: "Email Content",
    ehReadingEmail: "Reading Email...",
    ehRecordingReply: "Recording Reply...",
    ehTranscribingReply: "Transcribing Reply...",
    ehAnalyzingReply: "Analyzing Reply...",
    ehDisplayingReply: "Reply Draft",
    ehReadEmail: "Read Aloud",
    ehReplyByVoice: "Reply by Voice",
    ehStopRecording: "Stop Recording",
    ehAnalyzeReply: "Analyze Reply",
    ehUseImproved: "Use Improved",
    ehReRecord: "Re-Record",
    ehSendEmail: "Send Email",
    ehClearAll: "Clear All",
    ehSender: "Sender",
    ehRecipient: "Recipient",
    ehSubject: "Subject",
    ehBody: "Body",
    ehOriginalEmail: "Original Email",
    ehTranslatedEmail: "Translated Email",
    ehYourReply: "Your Reply",
    ehImprovedReply: "Improved Reply",
    ehSuggestions: "Suggestions",
    ehNoSuggestions: "No suggestions needed.",
    ehPlaceholderReply: "Your reply will appear here...",
    ehPermissionError: "Microphone permission denied.",
    ehNoAudioDetected: "No audio detected.",

    // AI Lab (New Section)
    aiLabTitle: "AI Lab",
    tabImage: "Image Gen",
    tabVideo: "Video Gen",
    tabThinking: "Thinking Lab",
    imgPromptPlaceholder: "Describe the image...",
    imgGenerate: "Generate Image",
    imgGenerating: "Generating Image...",
    imgEditTitle: "Edit this Image",
    imgEditPlaceholder: "Describe changes (e.g., 'Make it night time', 'Add a cat')...",
    imgGenerateEdit: "Generate Edit",
    vidPromptPlaceholder: "Describe the video...",
    vidGenerate: "Generate Video",
    vidGenerating: "Generating Video...",
    vidDisclaimer: "Video generation requires a paid API key (Veo).",
    vidEditTitle: "Extend this Video",
    vidEditPlaceholder: "Describe what happens next...",
    vidGenerateEdit: "Generate Extension",
    thinkPromptPlaceholder: "Enter a complex reasoning task...",
    thinkBudget: "Thinking Budget (Tokens)",
    thinkGenerate: "Generate Response",
    thinkGenerating: "Thinking...",
    thinkOutput: "Model Response",

    // Header/App level
    help: "Help",
    lightMode: "Light Mode",
    darkMode: "Dark Mode",
    
    // Safety
    safetyOn: "Safety: ON",
    safetyOff: "Safety: OFF",
    
    // HELP CONTENT
    helpContent: {
      helpTitle: "Help & Documentation",
      overallAppDescription: "This app uses advanced AI to extract, analyze, and generate content from documents, images, and audio.",
      howToStart: "Start by uploading a file, taking a photo, or using the microphone/text/YouTube inputs.",
      fileUploadHint: "Supports PDF, Images, DOCX, PPTX, and TXT files. Max 10 files.",
      micInputHint: "Record audio to transcribe text.",
      youtubeInputHint: "Extract transcripts from YouTube videos.",
      textInputHint: "Paste text directly for analysis.",
      extractionHint: "The app extracts text and layout. Toggle 'Smart Description' for images to get AI descriptions.",
      documentNavigationHint: "Navigate between multiple files using the controls at the top of the result area.",
      aiPersonaHint: "Define a system instruction to guide the AI's tone and behavior.",
      summaryHint: "Generate summaries with different styles (Bullet points, Paragraph, etc.).",
      chatHint: "Chat with your document to ask specific questions.",
      contentGenerationHint: "Generate new content (emails, posts, reports) based on the document context.",
      keyInsightsHint: "Extract key insights and takeaways automatically.",
      documentComparisonHint: "Compare two documents to find similarities and differences.",
      structuredDataHint: "Extract tables and forms into structured JSON data.",
      sentimentAnalysisHint: "Analyze the tone and sentiment of the text.",
      codeAnalysisHint: "Detect and explain code snippets found in the text.",
      podcastHint: "Generate a 2-host podcast script and audio discussing the content.",
      readAloudHint: "Listen to the text using natural sounding TTS.",
      translationHint: "Translate the document into other languages.",
      downloadExportCopyHint: "Download text, export to PDF, or copy to clipboard.",
      emailHandlingHint: "Specialized mode for processing email screenshots and dictating replies.",
      ocrSettingsHint: "Configure language and formatting preferences for text extraction."
    }
};

export const translations: Record<Language, TranslationContent> = {
  English: english,
  Russian: {
    ...english,
    title: "ВД супер ПРИЛОЖЕНИЕ",
    clearAll: "Очистить все", 
    currentDocument: "Текущий документ",
    moreTools: "Больше инструментов",
    uploadedFiles: "Загруженные файлы",
    analyzeImage: "Анализировать изображение",
    extractText: "Извлечь текст",
    podcastLanguage: "Язык подкаста", 
    smartSettingsTitle: "Умная транскрипция",
    stStyle: "Стиль",
    stTone: "Тон",
    stLength: "Длина",
    stComplexity: "Сложность",
    stFocus: "Фокус",
    stPurpose: "Цель",
    clickToUpload: "Нажмите или перетащите для загрузки",
    pasteHint: "или Вставьте (Ctrl+V)", // NEW
    safetyOn: "Безопасность: ВКЛ",
    safetyOff: "Безопасность: ВЫКЛ",

    // Smart Settings Options
    stOptLiterary: "Литературный",
    stOptScientific: "Научный",
    stOptArtistic: "Художественный",
    stOptBusiness: "Деловой",
    stOptFormal: "Формальный",
    stOptInformal: "Неформальный",
    stOptFriendly: "Дружелюбный",
    stOptNeutral: "Нейтральный",
    stOptFull: "Полный",
    stOptMedium: "Средний",
    stOptShort: "Краткий",
    stOptBeginner: "Начинающий",
    stOptIntermediate: "Средний",
    stOptAdvanced: "Продвинутый",
    stOptExpert: "Эксперт",
    stOptDescription: "Описание",
    stOptInstruction: "Инструкция",
    stOptAnalysis: "Анализ",
    stOptSummary: "Сводка",
    stOptExplain: "Объяснить",
    stOptDescribe: "Описать",
    stOptConvince: "Убедить",
    stOptInform: "Информировать",
    stOptAuto: "Авто",

    // ... all other Russian translations
    heroTitle: "Извлечь текст из Документов и Изображений",
    heroSubtitle: "мгновенно с ИИ",
    tabFiles: "Файлы и Камера",
    tabMic: "Микрофон",
    tabYoutube: "YouTube",
    tabText: "Ввод текста",
    supportedFormats: "PDF, Изображения, DOCX, PPTX или TXT",
    maxFiles: "Макс. 10 файлов",
    takePhoto: "Сделать фото",
    pasteTip: "Вставляйте (Ctrl+V) изображения напрямую!",
    aiPowered: "На базе ИИ",
    smartDescription: "Умное описание изображения",
    smartDescriptionDesc: "Получите подробное описание содержимого изображения от ИИ вместо обычного текста.",
    trainingMode: "Режим обучения",
    trainingModeDesc: "Структурировать материал для запоминания и обучающего подкаста.",
    extractTraining: "Извлечь (Режим обучения)",
    micTitle: "Голосовой ввод",
    micDesc: "Запишите свой голос для генерации текста, перевода или создания подкаста.",
    startRecord: "Начать запись",
    stopRecord: "Остановить запись",
    requestMic: "Запрос микрофона...",
    transcribe: "Расшифровать аудио",
    clearMic: "Очистить аудиоввод",
    recordedAudio: "Записанное аудио",
    historyTitle: "История расшифровок",
    noHistory: "История не найдена.",
    viewHistory: "История",
    clearHistory: "Очистить историю",
    load: "Загрузить",
    ytTitle: "Транскрипция YouTube",
    ytDesc: "Вставьте ссылку на YouTube ИЛИ введите название видео для извлечения контента.",
    ytPlaceholder: "Вставьте ссылку или введите название видео...",
    ytButton: "Найти и извлечь текст",
    ytProcessing: "Поиск и обработка...",
    ytModalTitle: "URL-адрес видео YouTube",
    ytModalInstructions: "Чтобы использовать видео YouTube в качестве источника, вставьте его URL-адрес ниже.",
    ytModalInputPlaceholder: "Вставьте URL-адрес видео YouTube*",
    ytModalNotes: "Примечания",
    ytNote1: "Будет импортирована только стенограмма.",
    ytNote2: "Поддерживаются только общедоступные видео YouTube.",
    ytNote3: "Недавно загруженные видео могут быть недоступны для импорта.",
    ytNoteMoreInfo: "Подробнее о распространенных причинах сбоев загрузки...",
    textInputTitle: "Ввод обычного текста",
    textInputDesc: "Вставьте или введите любой текст для обработки. Затем вы можете перевести его или сгенерировать сценарий подкаста.",
    textInputPlaceholder: "Введите или вставьте свой текст здесь...",
    processText: "Обработать текст",
    clearText: "Очистить текстовый ввод",
    filesLoaded: "Файлы загружены",
    audioTranscribed: "Аудио расшифровано",
    videoProcessed: "Видео обработано",
    changeInput: "Изменить ввод",
    extractAgain: "Извлечь снова",
    analyzeAgain: "Анализировать снова",
    transcribed: "Расшифровано",
    addPhoto: "Добавить фото",
    readyToExtract: "Готов к извлечению",
    readyToExtractDesc: "Загрузите документ, сделайте фотографию или вставьте ссылку, чтобы начать.",
    sourceText: "Исходный текст",
    imageDesc: "Описание изображения",
    podcastScript: "Сценарий подкаста",
    translated: "Переведено",
    extractedContent: "Извлеченный контент",
    generatePodcast: "Сгенерировать подкаст",
    generatingPodcast: "Генерация подкаста...",
    playAudio: "Воспроизвести аудио",
    pauseAudio: "Приостановить аудио",
    settings: "Настройки",
    original: "Оригинал",
    translate: "Перевести",
    download: "Скачать",
    copy: "Копировать",
    wordCount: "Количество слов",
    doc: "Документ",
    previousDocument: "Предыдущий документ",
    nextDocument: "Следующий документ",
    willAppearHere: "появится здесь...",
    voiceSettings: "Настройки голоса подкаста",
    voice: "Голос",
    readAloud: "Прочитать вслух",
    smartTts: "Умный синтез речи",
    smartTtsDesc: "Интеллектуально пропускает заголовки, нижние колонтитулы и номера страниц для естественного прослушивания.",
    generateAudio: "Сгенерировать аудио",
    cleaningText: "Очистка текста...",
    generatingSpeech: "Генерация речи...",
    ttsSettings: "Настройки TTS",
    ocrSettingsTitle: "Конфигурация OCR",
    ocrTargetLanguage: "Принудительный язык вывода",
    ocrAutoDetect: "Автоматическое определение",
    ocrOutputFormat: "Формат вывода",
    ocrCleaning: "Очистка текста",
    ocrIgnoreHeaders: "Игнорировать заголовки и нижние колонтитулы",
    ocrIgnoreHeadersDesc: "Пропускать номера страниц и повторяющиеся заголовки для более чистого текста.",
    summary: "Сводка",
    summaryTitle: "Сводка документа",
    chat: "Чат",
    chatPlaceholder: "Задайте вопрос по этому документу...",
    send: "Отправить",
    generatingSummary: "Генерация сводки...",
    generateSummary: "Сгенерировать сводку",
    exportPdf: "Экспорт в PDF",
    chatTitle: "Чат с документом",
    chatWelcome: "Спрашивайте меня что угодно об извлеченном тексте!",
    thinking: "Размышление...",
    summaryBulletPoints: "Маркеры",
    summaryParagraph: "Абзац",
    summaryShort: "Кратко",
    summaryCustom: "Пользовательский",
    summarySettings: "Настройки сводки",
    regenerateSummary: "Регенерировать сводку",
    simplifyText: "Упростить текст",
    showOriginal: "Показать оригинал",
    simplifiedVersion: "Упрощенная версия",
    simplifiedVersionDesc: "Это сгенерированная ИИ упрощенная версия текста (Объяснить как для 5-летнего). Переключите, чтобы увидеть оригинал.",
    structuredData: "Структурированные данные",
    structuredDataTitle: "Структурированные данные (таблицы/формы)",
    sentimentAnalysis: "Анализ настроения",
    sentimentAnalysisTitle: "Анализ настроения и тона",
    codeAnalysis: "Анализ кода",
    codeAnalysisTitle: "Фрагменты кода",
    entities: "Сущности",
    entitiesTitle: "Извлеченные сущности (JSON)",
    quiz: "Викторина",
    quizTitle: "Сгенерированная викторина",
    mindMap: "Интеллект-карта",
    mindMapTitle: "Код интеллект-карты (Mermaid)",
    aiPersonaTitle: "ИИ-персона / Системная инструкция",
    aiPersonaPlaceholder: "Например, действуйте как юрист. Предоставляйте ответы, строго относящиеся к юридическому контексту.",
    aiPersonaDesc: "Настраивает ответы ИИ для чата, сводки и генерации контента.",
    generateContent: "Генерировать",
    generateContentTitle: "Генерация контента ИИ",
    generateContentPlaceholder: "Опишите, что вы хотите сгенерировать на основе документа...",
    generateContentButton: "Сгенерировать контент",
    generatedOutput: "Сгенерированный вывод",
    keyInsights: "Ключевые идеи",
    keyInsightsTitle: "Ключевые идеи",
    comparison: "Сравнение",
    comparisonTitle: "Сравнение документов",
    loadMore: "Загрузить еще",
    sources: "Источники",
    groundingReferences: "Обосновывающие ссылки",
    help: "Помощь",
    lightMode: "Светлый режим",
    darkMode: "Темный режим",
    emailHandling: "Обработка электронной почты",
    emailHandlingTitle: "Обработчик электронной почты",
    emailHandlingDesc: "Делайте снимки экрана электронной почты, извлекайте текст, слушайте их и диктуйте ответы.",
    ehCaptureScreen: "Сделать снимок почты",
    ehAnalyzingEmail: "Анализ почты...",
    ehDisplayingEmail: "Содержимое почты",
    ehReadingEmail: "Чтение почты...",
    ehRecordingReply: "Запись ответа...",
    ehTranscribingReply: "Расшифровка ответа...",
    ehAnalyzingReply: "Анализ ответа...",
    ehDisplayingReply: "Черновик ответа",
    ehReadEmail: "Прочитать вслух",
    ehReplyByVoice: "Ответить голосом",
    ehStopRecording: "Остановить запись",
    ehAnalyzeReply: "Анализировать ответ",
    ehUseImproved: "Использовать улучшенный",
    ehReRecord: "Перезаписать",
    ehSendEmail: "Отправить почту",
    ehClearAll: "Очистить все",
    ehSender: "Отправитель",
    ehRecipient: "Получатель",
    ehSubject: "Тема",
    ehBody: "Тело",
    ehOriginalEmail: "Исходное письмо",
    ehTranslatedEmail: "Переведенное письмо",
    ehYourReply: "Ваш ответ",
    ehImprovedReply: "Улучшенный ответ",
    ehSuggestions: "Предложения",
    ehNoSuggestions: "Предложения не требуются.",
    ehPlaceholderReply: "Ваш ответ появится здесь...",
    ehPermissionError: "Разрешение на использование микрофона отклонено.",
    ehNoAudioDetected: "Аудио не обнаружено.",
    aiLabTitle: "ИИ Лаборатория",
    tabImage: "Генерация изображений",
    tabVideo: "Генерация видео",
    tabThinking: "Лаборатория мышления",
    imgPromptPlaceholder: "Опишите изображение...",
    imgGenerate: "Сгенерировать изображение",
    imgGenerating: "Генерация изображения...",
    imgEditTitle: "Редактировать это изображение",
    imgEditPlaceholder: "Опишите изменения (например, «Сделать ночное время», «Добавить кошку»).",
    imgGenerateEdit: "Генерировать изменения",
    vidPromptPlaceholder: "Опишите видео...",
    vidGenerate: "Генерировать видео",
    vidGenerating: "Генерация видео...",
    vidDisclaimer: "Для генерации видео требуется платный ключ API (Veo).",
    vidEditTitle: "Расширить это видео",
    vidEditPlaceholder: "Опишите, что произойдет дальше...",
    vidGenerateEdit: "Генерировать расширение",
    thinkPromptPlaceholder: "Введите сложную задачу для рассуждения...",
    thinkBudget: "Бюджет мышления (токены)",
    thinkGenerate: "Сгенерировать ответ",
    thinkGenerating: "Размышление...",
    thinkOutput: "Ответ модели",
    helpContent: {
      helpTitle: "Помощь и Документация",
      overallAppDescription: "Это приложение использует передовой ИИ для извлечения, анализа и генерации контента из документов, изображений и аудио.",
      howToStart: "Начните с загрузки файла, фото или использования входов микрофона/текста/YouTube.",
      fileUploadHint: "Поддерживает файлы PDF, изображения, DOCX, PPTX и TXT. Макс. 10 файлов.",
      micInputHint: "Записывайте аудио для транскрибирования текста.",
      youtubeInputHint: "Извлекайте транскрипты из видео YouTube.",
      textInputHint: "Вставляйте текст напрямую для анализа.",
      extractionHint: "Приложение извлекает текст и макет. Переключите 'Smart Description' для изображений, чтобы получить описания ИИ.",
      documentNavigationHint: "Перемещайтесь между несколькими файлами, используя элементы управления в верхней части области результатов.",
      aiPersonaHint: "Определите системную инструкцию, чтобы направлять тон и поведение ИИ.",
      summaryHint: "Генерируйте сводки в различных стилях (маркеры, абзац и т. д.).",
      chatHint: "Общайтесь с документом, чтобы задавать конкретные вопросы.",
      contentGenerationHint: "Генерируйте новый контент (электронные письма, посты, отчеты) на основе контекста документа.",
      keyInsightsHint: "Автоматически извлекайте ключевые идеи и выводы.",
      documentComparisonHint: "Сравнивайте два документа, чтобы найти сходства и различия.",
      structuredDataHint: "Извлекайте таблицы и формы в структурированные данные JSON.",
      sentimentAnalysisHint: "Анализируйте тон и настроение текста.",
      codeAnalysisHint: "Обнаруживайте и объясняйте фрагменты кода, найденные в тексте.",
      podcastHint: "Генерируйте сценарий подкаста с двумя ведущими и аудио, обсуждающее содержимое.",
      readAloudHint: "Слушайте текст с помощью естественного синтеза речи.",
      translationHint: "Переводите документ на другие языки.",
      downloadExportCopyHint: "Скачивайте текст, экспортируйте в PDF или копируйте в буфер обмена.",
      emailHandlingHint: "Специализированный режим для обработки снимков экрана электронной почты и диктовки ответов.",
      ocrSettingsHint: "Настройте язык и параметры форматирования для извлечения текста."
    }
  },
  Slovak: {
    ...english,
    title: "VD super APLIKÁCIA",
    clearAll: "Vymazať všetko", 
    currentDocument: "Aktuálny dokument",
    moreTools: "Viac nástrojov",
    podcastLanguage: "Jazyk podcastu", 
    smartSettingsTitle: "Inteligentný prepis",
    stStyle: "Štýl",
    stTone: "Tón",
    stLength: "Dĺžka",
    stComplexity: "Zložitosť",
    stFocus: "Zameranie",
    stPurpose: "Účel",
    clickToUpload: "Kliknite pre nahratie alebo potiahnite a pustite",
    pasteHint: "alebo Vložte (Ctrl+V)", // NEW
    safetyOn: "Bezpečnosť: ZAP",
    safetyOff: "Bezpečnosť: VYP",

    // Smart Settings Options (Slovak)
    stOptLiterary: "Literárny",
    stOptScientific: "Vedecký",
    stOptArtistic: "Umelecký",
    stOptBusiness: "Obchodný",
    stOptFormal: "Formálny",
    stOptInformal: "Neformálny",
    stOptFriendly: "Priateľský",
    stOptNeutral: "Neutrálny",
    stOptFull: "Plný",
    stOptMedium: "Stredný",
    stOptShort: "Krátky",
    stOptBeginner: "Začiatočník",
    stOptIntermediate: "Stredne pokročilý",
    stOptAdvanced: "Pokročilý",
    stOptExpert: "Expert",
    stOptDescription: "Popis",
    stOptInstruction: "Inštrukcia",
    stOptAnalysis: "Analýza",
    stOptSummary: "Súhrn",
    stOptExplain: "Vysvetliť",
    stOptDescribe: "Popísať",
    stOptConvince: "Presvedčiť",
    stOptInform: "Informovať",
    stOptAuto: "Automaticky",

    // ... all other Slovak translations
    heroTitle: "Extrahujte text z dokumentov a obrázkov",
    heroSubtitle: "okamžite pomocou AI",
    tabFiles: "Súbory a kamera",
    tabMic: "Mikrofón",
    tabYoutube: "YouTube",
    tabText: "Textový vstup",
    supportedFormats: "PDF, obrázky, DOCX, PPTX alebo TXT",
    maxFiles: "Max 10 súborov",
    takePhoto: "Odfotiť",
    pasteTip: "Vložte (Ctrl+V) obrázky priamo!",
    aiPowered: "Poháňané AI",
    smartDescription: "Inteligentný popis obrázka",
    smartDescriptionDesc: "Získajte podrobný popis obsahu obrázka od AI namiesto len surového textu.",
    trainingMode: "Tréningový režim",
    trainingModeDesc: "Štruktúrovať materiál na zapamätanie a tréningový podcast.",
    extractTraining: "Extrahovať (Tréning)",
    micTitle: "Audio vstup",
    micDesc: "Nahrajte svoj hlas na generovanie textu pre prepis, preklad alebo vytvorenie podcastu.",
    startRecord: "Začať nahrávanie",
    stopRecord: "Zastaviť nahrávanie",
    requestMic: "Žiadosť o mikrofón...",
    transcribe: "Prepísať audio",
    clearMic: "Vymazať audio vstup",
    recordedAudio: "Nahraté audio",
    historyTitle: "História prepisu",
    noHistory: "Žiadna história nebola nájdená.",
    viewHistory: "História",
    clearHistory: "Vymazať históriu",
    load: "Načítať",
    ytTitle: "Prepis YouTube",
    ytDesc: "Vložte odkaz na YouTube ALEBO zadajte názov videa na extrahovanie obsahu.",
    ytPlaceholder: "Vložte odkaz alebo zadajte názov videa...",
    ytButton: "Nájsť a extrahovať text",
    ytProcessing: "Vyhľadávanie a spracovanie...",
    ytModalTitle: "URL adresa videa YouTube",
    ytModalInstructions: "Ak chcete použiť video YouTube ako zdroj, vložte jeho URL adresu nižšie.",
    ytModalInputPlaceholder: "Vložte URL adresu videa YouTube*",
    ytModalNotes: "Poznámky",
    ytNote1: "Importovaný bude iba prepis.",
    ytNote2: "Podporované sú iba verejné videá YouTube.",
    ytNote3: "Nedávno nahrané videá nemusia byť k dispozícii na import.",
    ytNoteMoreInfo: "Viac o bežných dôvodoch zlyhania nahrávania...",
    textInputTitle: "Vstup obyčajného textu",
    textInputDesc: "Vložte alebo napíšte akýkoľvek text na spracovanie. Potom ho môžete preložiť alebo vygenerovať scenár podcastu.",
    textInputPlaceholder: "Zadajte alebo vložte svoj text sem...",
    processText: "Spracovať text",
    clearText: "Vymazať textový vstup",
    filesLoaded: "Súbory načítané",
    audioTranscribed: "Audio prepísané",
    videoProcessed: "Video spracované",
    changeInput: "Zmeniť vstup",
    extractAgain: "Extrahovať znova",
    analyzeAgain: "Analyzovať znova",
    transcribed: "Prepísané",
    addPhoto: "Pridať fotografiu",
    readyToExtract: "Pripravené na extrakciu",
    readyToExtractDesc: "Nahrajte dokument, urobte fotografiu alebo vložte odkaz, aby ste mohli začať.",
    sourceText: "Zdrojový text",
    imageDesc: "Popis obrázka",
    podcastScript: "Scenár podcastu",
    translated: "Preložené",
    extractedContent: "Extrahovaný obsah",
    generatePodcast: "Generovať podcast",
    generatingPodcast: "Generovanie podcastu...",
    playAudio: "Prehrať audio",
    pauseAudio: "Pozastaviť audio",
    settings: "Nastavenia",
    original: "Originál",
    translate: "Preložiť",
    download: "Stiahnuť",
    copy: "Kopírovať",
    wordCount: "Počet slov",
    doc: "Dokument",
    previousDocument: "Predchádzajúci dokument",
    nextDocument: "Ďalší dokument",
    willAppearHere: "sa objaví tu...",
    voiceSettings: "Nastavenia hlasu podcastu",
    voice: "Hlas",
    readAloud: "Prečítať nahlas",
    smartTts: "Inteligentný prevod textu na reč",
    smartTtsDesc: "Inteligentne preskakuje hlavičky, pätičky a čísla strán pre prirodzený zážitok z počúvania.",
    generateAudio: "Generovať audio",
    cleaningText: "Čistenie textu...",
    generatingSpeech: "Generovanie reči...",
    ttsSettings: "Nastavenia TTS",
    ocrSettingsTitle: "Konfigurácia OCR",
    ocrTargetLanguage: "Vynútiť výstupný jazyk",
    ocrAutoDetect: "Automatická detekcia",
    ocrOutputFormat: "Výstupný formát",
    ocrCleaning: "Čistenie textu",
    ocrIgnoreHeaders: "Ignorovať hlavičky a pätičky",
    ocrIgnoreHeadersDesc: "Preskočiť čísla strán a opakujúce sa hlavičky pre čistejší text.",
    summary: "Zhrnutie",
    summaryTitle: "Zhrnutie dokumentu",
    chat: "Chat",
    chatPlaceholder: "Opýtajte sa otázku o tomto dokumente...",
    send: "Odoslať",
    generatingSummary: "Generovanie zhrnutia...",
    generateSummary: "Generovať zhrnutie",
    exportPdf: "Exportovať PDF",
    chatTitle: "Chat s dokumentom",
    chatWelcome: "Opýtajte sa ma čokoľvek o extrahovanom texte!",
    thinking: "Myslím...",
    summaryBulletPoints: "Odrážky",
    summaryParagraph: "Odstavec",
    summaryShort: "Krátke",
    summaryCustom: "Vlastné",
    summarySettings: "Nastavenia zhrnutia",
    regenerateSummary: "Regenerovať zhrnutie",
    simplifyText: "Zjednodušiť text",
    showOriginal: "Zobraziť originál",
    simplifiedVersion: "Zjednodušená verzia",
    simplifiedVersionDesc: "Toto je AI generovaná zjednodušená verzia textu (Vysvetli ako 5-ročnému). Prepínajte pre zobrazenie originálu.",
    structuredData: "Štruktúrované dáta",
    structuredDataTitle: "Štruktúrované dáta (tabuľky/formuláre)",
    sentimentAnalysis: "Analýza sentimentu",
    sentimentAnalysisTitle: "Analýza sentimentu a tónu",
    codeAnalysis: "Analýza kódu",
    codeAnalysisTitle: "Úryvky kódu",
    entities: "Entity",
    entitiesTitle: "Extrahované entity (JSON)",
    quiz: "Kvíz",
    quizTitle: "Generovaný kvíz",
    mindMap: "Myšlienková mapa",
    mindMapTitle: "Kód myšlienkovej mapy (Mermaid)",
    aiPersonaTitle: "AI Persona / Systémová inštrukcia",
    aiPersonaPlaceholder: "napr. Pôsobte ako právny expert. Poskytujte len odpovede, ktoré sú veľmi relevantné pre právny kontext.",
    aiPersonaDesc: "Prispôsobuje odpovede AI pre chat, zhrnutie a generovanie obsahu.",
    generateContent: "Generovať",
    generateContentTitle: "Generovanie obsahu AI",
    generateContentPlaceholder: "Popíšte, čo chcete generovať na základe dokumentu...",
    generateContentButton: "Generovať obsah",
    generatedOutput: "Vygenerovaný výstup",
    keyInsights: "Kľúčové poznatky",
    keyInsightsTitle: "Kľúčové poznatky",
    comparison: "Porovnanie",
    comparisonTitle: "Porovnanie dokumentov",
    loadMore: "Načítať viac",
    sources: "Zdroje",
    groundingReferences: "Referencie uzemnenia",
    help: "Pomoc",
    lightMode: "Svetlý režim",
    darkMode: "Tmavý režim",
    emailHandling: "Spracovanie e-mailov",
    emailHandlingTitle: "Správca e-mailov",
    emailHandlingDesc: "Zachyťte snímky obrazovky e-mailov, extrahujte text, počúvajte ich a diktujte odpovede.",
    ehCaptureScreen: "Zachyťte e-mail",
    ehAnalyzingEmail: "Analyzujem e-mail...",
    ehDisplayingEmail: "Obsah e-mailu",
    ehReadingEmail: "Čítam e-mail...",
    ehRecordingReply: "Nahrávam odpoveď...",
    ehTranscribingReply: "Prepisujem odpoveď...",
    ehAnalyzingReply: "Analyzujem odpoveď...",
    ehDisplayingReply: "Návrh odpovede",
    ehReadEmail: "Prečítať nahlas",
    ehReplyByVoice: "Odpovedať hlasom",
    ehStopRecording: "Zastaviť nahrávanie",
    ehAnalyzeReply: "Analyzovať odpoveď",
    ehUseImproved: "Použiť vylepšené",
    ehReRecord: "Znova nahrať",
    ehSendEmail: "Odoslať e-mail",
    ehClearAll: "Vymazať všetko",
    ehSender: "Odosielateľ",
    ehRecipient: "Príjemca",
    ehSubject: "Predmet",
    ehBody: "Telo",
    ehOriginalEmail: "Pôvodný e-mail",
    ehTranslatedEmail: "Preložený e-mail",
    ehYourReply: "Vaša odpoveď",
    ehImprovedReply: "Vylepšená odpoveď",
    ehSuggestions: "Návrhy",
    ehNoSuggestions: "Nie sú potrebné žiadne návrhy.",
    ehPlaceholderReply: "Vaša odpoveď sa objaví tu...",
    ehPermissionError: "Povolenie na mikrofón odmietnuté.",
    ehNoAudioDetected: "Nezistené žiadne audio.",
    aiLabTitle: "AI Laboratórium",
    tabImage: "Generácia obrázkov",
    tabVideo: "Generácia videí",
    tabThinking: "Mysliace laboratórium",
    imgPromptPlaceholder: "Popíšte obrázok...",
    imgGenerate: "Generovať obrázok",
    imgGenerating: "Generujem obrázok...",
    imgEditTitle: "Upraviť tento obrázok",
    imgEditPlaceholder: "Popíšte zmeny (napr. 'Urobte noc', 'Pridajte mačku')...",
    imgGenerateEdit: "Generovať úpravu",
    vidPromptPlaceholder: "Popíšte video...",
    vidGenerate: "Generovať video",
    vidGenerating: "Generujem video...",
    vidDisclaimer: "Generovanie videa vyžaduje platený API kľúč (Veo).",
    vidEditTitle: "Rozšíriť toto video",
    vidEditPlaceholder: "Popíšte, čo sa stane ďalej...",
    vidGenerateEdit: "Generovať rozšírenie",
    thinkPromptPlaceholder: "Zadajte komplexnú úlohu na uvažovanie...",
    thinkBudget: "Rozpočet na myslenie (tokeny)",
    thinkGenerate: "Generovať odpoveď",
    thinkGenerating: "Myslím...",
    thinkOutput: "Odpoveď modelu",
    helpContent: {
      helpTitle: "Pomoc a dokumentácia",
      overallAppDescription: "Táto aplikácia využíva pokročilú AI na extrakciu, analýzu a generovanie obsahu z dokumentov, obrázkov a zvuku.",
      howToStart: "Začnite nahraním súboru, odfotením alebo použitím mikrofónu/textových/YouTube vstupov.",
      fileUploadHint: "Podporuje súbory PDF, obrázky, DOCX, PPTX a TXT. Max. 10 súborov.",
      micInputHint: "Nahrávajte zvuk pre prepis textu.",
      youtubeInputHint: "Extrahujte prepisy z videí YouTube.",
      textInputHint: "Vložte text priamo na analýzu.",
      extractionHint: "Aplikácia extrahuje text a rozloženie. Prepnite 'Inteligentný popis' pre obrázky, aby ste získali popisy AI.",
      documentNavigationHint: "Navigujte medzi viacerými súbormi pomocou ovládacích prvkov v hornej časti oblasti výsledkov.",
      aiPersonaHint: "Definujte systémovú inštrukciu na usmernenie tónu a správania AI.",
      summaryHint: "Generujte zhrnutia s rôznymi štýlmi (Odrážky, Odstavec atď.).",
      chatHint: "Chatujte s dokumentom a pýtajte sa konkrétne otázky.",
      contentGenerationHint: "Generujte nový obsah (e-maily, príspevky, správy) na základe kontextu dokumentu.",
      keyInsightsHint: "Automaticky extrahujte kľúčové poznatky a závery.",
      documentComparisonHint: "Porovnajte dva dokumenty, aby ste našli podobnosti a rozdiely.",
      structuredDataHint: "Extrahujte tabuľky a formuláre do štruktúrovaných dát JSON.",
      sentimentAnalysisHint: "Analyzujte tón a sentiment textu.",
      codeAnalysisHint: "Detegujte a vysvetlite úryvky kódu nájdené v texte.",
      podcastHint: "Generujte scenár podcastu s 2 hostiteľmi a zvukom, ktorý diskutuje o obsahu.",
      readAloudHint: "Počúvajte text pomocou prirodzeného prevodu textu na reč.",
      translationHint: "Preložte dokument do iných jazykov.",
      downloadExportCopyHint: "Stiahnite text, exportujte do PDF alebo skopírujte do schránky.",
      emailHandlingHint: "Špecializovaný režim na spracovanie snímok obrazovky e-mailov a diktovanie odpovedí.",
      ocrSettingsHint: "Nakonfigurujte jazyk a preferencie formátovania pre extrakciu textu."
    }
  }
};
