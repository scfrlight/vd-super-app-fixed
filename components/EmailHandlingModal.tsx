
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { X, Mail, Camera, Play, Pause, MicVocal, Loader2, AlertCircle, MessageSquareQuote, MailCheck, MailPlus, Send, History, Sparkles, Check } from './Icons';
import { Button } from './Button';
import { CameraCaptureModal } from './CameraCaptureModal';
import { translations, Language } from '../utils/translations';
import { 
  fileToBase64, 
  extractEmailContent, 
  translateText, 
  generateSpeech, 
  cleanTextForSpeech, 
  transcribeAudio, 
  analyzeAndImproveEmailReply 
} from '../services/geminiService';
import { EmailContent, EmailReplyAnalysis, EmailHandlingStep } from '../types';

interface EmailHandlingModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  systemInstruction?: string;
  isSystemInstructionEnabled?: boolean;
  addToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

const ALL_TTS_VOICES = [
  { name: 'Puck', gender: 'Male' },
  { name: 'Charon', gender: 'Male' },
  { name: 'Kore', gender: 'Female' },
  { name: 'Fenrir', gender: 'Male' },
  { name: 'Zephyr', gender: 'Female' }
];

export const EmailHandlingModal: React.FC<EmailHandlingModalProps> = ({ 
  isOpen, 
  onClose, 
  language, 
  systemInstruction = '', 
  isSystemInstructionEnabled = false, 
  addToast 
}) => {
  const t = translations[language];
  
  const [currentStep, setCurrentStep] = useState<EmailHandlingStep>(EmailHandlingStep.CAPTURE_EMAIL_SCREEN);
  const [currentError, setCurrentError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>('');

  const [emailImageFile, setEmailImageFile] = useState<File | null>(null);
  const [originalEmailContent, setOriginalEmailContent] = useState<EmailContent | null>(null);
  const [translatedEmailBody, setTranslatedEmailBody] = useState<string | null>(null);
  const [ttsEmailAudioUrl, setTtsEmailAudioUrl] = useState<string | null>(null);
  const [isPlayingTts, setIsPlayingTts] = useState(false);
  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);

  const [recordedReplyBlob, setRecordedReplyBlob] = useState<Blob | null>(null);
  const [recordedReplyUrl, setRecordedReplyUrl] = useState<string | null>(null);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [isRecordingReply, setIsRecordingReply] = useState(false);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioPlaybackRef = useRef<HTMLAudioElement | null>(null); // For playing back recorded reply
  const [isPlayingRecordedReply, setIsPlayingRecordedReply] = useState(false);

  const [transcribedReplyText, setTranscribedReplyText] = useState<string | null>(null);
  const [replyAnalysis, setReplyAnalysis] = useState<EmailReplyAnalysis | null>(null);
  const [currentReplyText, setCurrentReplyText] = useState<string | null>(null); // Holds either transcribed or improved

  const [showCameraModal, setShowCameraModal] = useState(false);

  const effectiveSystemInstruction = isSystemInstructionEnabled && systemInstruction.trim() ? systemInstruction.trim() : undefined;

  // Cleanup effect for audio and media recorder
  useEffect(() => {
    const cleanupAudio = () => {
      if (ttsAudioRef.current && isPlayingTts) {
        ttsAudioRef.current.pause();
        setIsPlayingTts(false);
      }
      if (recordedReplyUrl) URL.revokeObjectURL(recordedReplyUrl); // Revoke recorded audio URL
      if (ttsEmailAudioUrl) URL.revokeObjectURL(ttsEmailAudioUrl); // Revoke TTS audio URL
      if (audioPlaybackRef.current && isPlayingRecordedReply) {
        audioPlaybackRef.current.pause();
        setIsPlayingRecordedReply(false);
      }
    };

    const cleanupMediaRecorder = () => {
      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
        mediaRecorder.stream.getTracks().forEach(track => track.stop());
        setMediaRecorder(null);
      }
    };
    
    // Pause audio when modal is closed or step changes in a way that unmounts players
    if (!isOpen || 
        (currentStep !== EmailHandlingStep.READING_EMAIL && isPlayingTts) ||
        (currentStep < EmailHandlingStep.DISPLAYING_REPLY && isPlayingRecordedReply)
    ) {
      cleanupAudio();
      cleanupMediaRecorder(); // Also stop recorder if active
    }

    // Cleanup on unmount
    return () => {
      cleanupAudio();
      cleanupMediaRecorder();
    };
  }, [isOpen, currentStep, isPlayingTts, isPlayingRecordedReply, mediaRecorder, ttsEmailAudioUrl, recordedReplyUrl]);


  const resetAllStates = useCallback(() => {
    // Explicitly pause audio before resetting states
    if (ttsAudioRef.current) ttsAudioRef.current.pause();
    if (audioPlaybackRef.current) audioPlaybackRef.current.pause();

    setCurrentStep(EmailHandlingStep.CAPTURE_EMAIL_SCREEN);
    setCurrentError(null);
    setIsLoading(false);
    setStatusMessage('');
    setEmailImageFile(null);
    setOriginalEmailContent(null);
    setTranslatedEmailBody(null);
    if (ttsEmailAudioUrl) URL.revokeObjectURL(ttsEmailAudioUrl); 
    setTtsEmailAudioUrl(null);
    setIsPlayingTts(false);
    if (recordedReplyUrl) URL.revokeObjectURL(recordedReplyUrl); 
    setRecordedReplyBlob(null);
    setRecordedReplyUrl(null);
    setIsRecordingReply(false);
    setTranscribedReplyText(null);
    setReplyAnalysis(null);
    setCurrentReplyText(null);
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      mediaRecorder.stream.getTracks().forEach(track => track.stop());
    }
    setMediaRecorder(null);
    audioChunksRef.current = [];
    setShowCameraModal(false);
  }, [ttsEmailAudioUrl, recordedReplyUrl, mediaRecorder]);

  // Handle TTS audio playback
  useEffect(() => {
    if (ttsEmailAudioUrl && ttsAudioRef.current) {
      ttsAudioRef.current.src = ttsEmailAudioUrl;
      ttsAudioRef.current.load();
      ttsAudioRef.current.onended = () => setIsPlayingTts(false);
      ttsAudioRef.current.onplay = () => setIsPlayingTts(true);
      ttsAudioRef.current.onpause = () => setIsPlayingTts(false);
    }
  }, [ttsEmailAudioUrl]);

  // Handle recorded reply audio playback
  useEffect(() => {
    if (recordedReplyUrl && audioPlaybackRef.current) {
      audioPlaybackRef.current.src = recordedReplyUrl;
      audioPlaybackRef.current.load();
      audioPlaybackRef.current.onended = () => setIsPlayingRecordedReply(false);
      audioPlaybackRef.current.onplay = () => setIsPlayingRecordedReply(true);
      audioPlaybackRef.current.onpause = () => setIsPlayingRecordedReply(false);
    }
  }, [recordedReplyUrl]);

  const handleCaptureEmailScreen = useCallback((incomingBlob: Blob) => {
    // Ensure it's a File object with name and lastModified properties
    const file = new File([incomingBlob], `camera-capture-${Date.now()}.jpg`, { type: incomingBlob.type });
    setEmailImageFile(file);
    setShowCameraModal(false);
    setCurrentStep(EmailHandlingStep.EXTRACTING_EMAIL_TEXT);
  }, []);

  // --- Step 2: Extracting & Translating Email Text ---
  useEffect(() => {
    const processEmailImage = async () => {
      if (currentStep === EmailHandlingStep.EXTRACTING_EMAIL_TEXT && emailImageFile) {
        setIsLoading(true);
        setStatusMessage(t.ehAnalyzingEmail);
        setCurrentError(null);
        try {
          const base64 = await fileToBase64(emailImageFile);
          const extractedEmail = await extractEmailContent(base64, emailImageFile.type);
          setOriginalEmailContent(extractedEmail);

          // Translate if original language is different from app interface language
          if (extractedEmail.originalLanguage && extractedEmail.originalLanguage.toLowerCase() !== language.toLowerCase() && extractedEmail.body.trim()) {
            setStatusMessage(`${t.ehAnalyzingEmail} (${t.translate})...`);
            const translatedBody = await translateText(extractedEmail.body, language);
            setTranslatedEmailBody(translatedBody);
            addToast('info', `Email translated from ${extractedEmail.originalLanguage} to ${language}.`);
          } else {
            setTranslatedEmailBody(extractedEmail.body); 
          }
          
          addToast('success', 'Email extracted!');
          setCurrentStep(EmailHandlingStep.DISPLAYING_EMAIL);
        } catch (e: any) {
          console.error("Email extraction/translation error:", e);
          setCurrentError(e.message || "Failed to extract email content.");
          addToast('error', e.message || "Failed to extract email content.");
          setIsLoading(false); 
        } finally {
          setIsLoading(false);
        }
      }
    };
    processEmailImage();
  }, [currentStep, emailImageFile, language, t, addToast]);

  // --- Step 3: Read Email Aloud ---
  const handleReadEmailAloud = useCallback(async () => {
    if (!originalEmailContent?.body) return;
    setIsLoading(true);
    setStatusMessage(t.ehReadingEmail);
    setCurrentError(null);
    if (ttsEmailAudioUrl) URL.revokeObjectURL(ttsEmailAudioUrl);

    try {
      const textToSpeak = translatedEmailBody || originalEmailContent.body;
      const cleanText = await cleanTextForSpeech(textToSpeak);
      const audioUrl = await generateSpeech(cleanText, ALL_TTS_VOICES[0].name, language); 
      setTtsEmailAudioUrl(audioUrl);
      setCurrentStep(EmailHandlingStep.READING_EMAIL);
      // Ensure audio playback starts after URL is set and component updates
      setTimeout(() => {
        if (ttsAudioRef.current) {
          ttsAudioRef.current.play().catch(e => console.error("TTS play failed:", e));
        }
      }, 100);
      addToast('info', 'Reading email aloud...');
    } catch (e: any) {
      console.error("TTS generation error:", e);
      setCurrentError(e.message || "Failed to generate speech for email.");
      addToast('error', e.message || "Failed to generate speech.");
    } finally {
      setIsLoading(false);
    }
  }, [originalEmailContent, translatedEmailBody, t, addToast, ttsEmailAudioUrl]);

  const toggleTtsPlayback = useCallback(() => {
    if (ttsAudioRef.current) {
      isPlayingTts ? ttsAudioRef.current.pause() : ttsAudioRef.current.play();
    }
  }, [isPlayingTts]);

  // --- Step 4 & 5: Record & Transcribe Reply ---
  const startRecordingReply = useCallback(async () => {
    setCurrentError(null);
    audioChunksRef.current = [];
    setRecordedReplyBlob(null);
    setRecordedReplyUrl(null);
    setTranscribedReplyText(null);
    setReplyAnalysis(null);
    setCurrentReplyText(null);
    setIsRecordingReply(true);
    setStatusMessage(t.ehRecordingReply);
    setCurrentStep(EmailHandlingStep.RECORDING_REPLY);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm; codecs=opus' }); 
      
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: recorder.mimeType });
        if (audioBlob.size === 0) {
          // Stop media stream tracks only if recorder hasn't already done it (e.g. on error)
          stream.getTracks().forEach(track => track.stop());
          setMediaRecorder(null); // Clear recorder reference here
          setIsRecordingReply(false);
          setCurrentStep(EmailHandlingStep.DISPLAYING_EMAIL); // Go back to email display to let user re-record
          addToast('error', t.ehNoAudioDetected);
          return; // Exit early if no audio
        }
        setRecordedReplyBlob(audioBlob);
        setRecordedReplyUrl(URL.createObjectURL(audioBlob));
        stream.getTracks().forEach(track => track.stop()); 
        setMediaRecorder(null);
        setIsRecordingReply(false);
        addToast('info', 'Reply recorded. Transcribing...');
        setCurrentStep(EmailHandlingStep.TRANSCRIBING_REPLY);
      };

      recorder.onerror = (event: Event) => {
        const error = (event as any).error;
        console.error("MediaRecorder Error:", error);
        setCurrentError(`Recording error: ${error.name} - ${error.message}`);
        setIsRecordingReply(false);
        stream.getTracks().forEach(track => track.stop());
        setMediaRecorder(null);
        setCurrentStep(EmailHandlingStep.DISPLAYING_EMAIL); // Go back to email display on error
        addToast('error', `Recording error: ${error.message}`);
      };

      recorder.start();
      setMediaRecorder(recorder);
    } catch (err: any) {
      console.error("Microphone Access Error:", err);
      setCurrentError(t.ehPermissionError);
      setIsRecordingReply(false);
      setCurrentStep(EmailHandlingStep.DISPLAYING_EMAIL); 
      addToast('error', t.ehPermissionError);
    }
  }, [t, addToast]);

  const stopRecordingReply = useCallback(() => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
    }
  }, [mediaRecorder]);

  // Handle transcription after recording
  useEffect(() => {
    const transcribeRecordedReply = async () => {
      if (currentStep === EmailHandlingStep.TRANSCRIBING_REPLY && recordedReplyBlob) {
        setIsLoading(true);
        setStatusMessage(t.ehTranscribingReply);
        setCurrentError(null);
        try {
          const base64Audio = await fileToBase64(recordedReplyBlob);
          const transcribed = await transcribeAudio(base64Audio, recordedReplyBlob.type);
          if (!transcribed.trim()) {
            throw new Error(t.ehNoAudioDetected);
          }
          setTranscribedReplyText(transcribed);
          setCurrentReplyText(transcribed); // Default to transcribed
          addToast('success', 'Reply transcribed!');
          setCurrentStep(EmailHandlingStep.ANALYZING_REPLY);
        } catch (e: any) {
          console.error("Transcription error:", e);
          setCurrentError(e.message || "Failed to transcribe reply.");
          addToast('error', e.message || "Failed to transcribe reply.");
          setIsLoading(false);
          setCurrentStep(EmailHandlingStep.RECORDING_REPLY); 
        } finally {
          setIsLoading(false);
        }
      }
    };
    transcribeRecordedReply();
  }, [currentStep, recordedReplyBlob, t, addToast]);

  // --- Step 6 & 7: Analyze & Improve Reply ---
  useEffect(() => {
    const analyzeReply = async () => {
      if (currentStep === EmailHandlingStep.ANALYZING_REPLY && transcribedReplyText && originalEmailContent) {
        setIsLoading(true);
        setStatusMessage(t.ehAnalyzingReply);
        setCurrentError(null);
        try {
          const analysis = await analyzeAndImproveEmailReply(
            transcribedReplyText, 
            originalEmailContent, 
            language, 
            effectiveSystemInstruction
          );
          setReplyAnalysis(analysis);
          // Only use improved reply if it's significantly different/better
          if (analysis.improvedReply.trim() !== analysis.originalReply.trim()) {
            setCurrentReplyText(analysis.improvedReply);
          } else {
            setCurrentReplyText(analysis.originalReply);
          }
          addToast('success', 'Reply analyzed and improved!');
          setCurrentStep(EmailHandlingStep.DISPLAYING_REPLY);
        } catch (e: any) {
          console.error("Reply analysis error:", e);
          setCurrentError(e.message || "Failed to analyze reply.");
          addToast('error', e.message || "Failed to analyze reply.");
          setIsLoading(false);
          setCurrentStep(EmailHandlingStep.DISPLAYING_REPLY); 
        } finally {
          setIsLoading(false);
        }
      }
    };
    analyzeReply();
  }, [currentStep, transcribedReplyText, originalEmailContent, language, effectiveSystemInstruction, t, addToast]);

  const toggleRecordedReplyPlayback = useCallback(() => {
    if (audioPlaybackRef.current) {
      isPlayingRecordedReply ? audioPlaybackRef.current.pause() : audioPlaybackRef.current.play();
    }
  }, [isPlayingRecordedReply]);

  if (!isOpen) return null;

  if (showCameraModal) {
    return (
      <CameraCaptureModal 
        onCapture={(file) => handleCaptureEmailScreen(file)}
        onClose={() => setShowCameraModal(false)}
      />
    );
  }

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center p-8 text-center flex-1">
          <Loader2 className="w-8 h-8 text-emerald-500 animate-spin mb-4" />
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{statusMessage}</p>
        </div>
      );
    }

    if (currentError) {
      return (
        <div className="flex flex-col items-center justify-center p-8 text-center flex-1">
          <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 mb-4">
            <AlertCircle className="w-6 h-6" />
          </div>
          <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-2">{t.ehDisplayingEmail}</p>
          <p className="text-sm text-red-600 dark:text-red-400 max-w-md mb-6">{currentError}</p>
          <Button onClick={resetAllStates} variant="danger" icon={<X className="w-4 h-4" />}>
            {t.ehClearAll}
          </Button>
        </div>
      );
    }

    switch (currentStep) {
      case EmailHandlingStep.CAPTURE_EMAIL_SCREEN:
        return (
          <div className="flex flex-col items-center justify-center p-8 md:p-12 text-center flex-1 max-w-xl mx-auto">
            <div className="w-14 h-14 rounded-xl bg-zinc-100 dark:bg-[#1A1D22] border border-zinc-200 dark:border-white/[0.07] flex items-center justify-center mb-6 text-emerald-600 dark:text-emerald-400">
              <Mail className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 mb-3">
              {t.emailHandlingTitle}
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-8 max-w-md leading-relaxed">
              {t.emailHandlingDesc}
            </p>
            <Button onClick={() => setShowCameraModal(true)} icon={<Camera className="w-4 h-4" />} variant="primary" size="lg">
              {t.ehCaptureScreen}
            </Button>
          </div>
        );

      case EmailHandlingStep.DISPLAYING_EMAIL:
      case EmailHandlingStep.READING_EMAIL:
      case EmailHandlingStep.RECORDING_REPLY:
      case EmailHandlingStep.TRANSCRIBING_REPLY:
        return (
          <div className="flex flex-col flex-1 p-6 md:p-8 custom-scrollbar overflow-y-auto w-full max-w-[760px] mx-auto h-full">
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-5 flex items-center gap-2.5">
              <MailCheck className="w-5 h-5 text-emerald-500" />
              {t.ehDisplayingEmail}
            </h3>

            {originalEmailContent && (
              <div className="bg-white dark:bg-[#121417] p-6 rounded-xl border border-zinc-200 dark:border-white/[0.07] mb-6 w-full">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  {originalEmailContent.sender && (
                    <div className="text-sm text-zinc-700 dark:text-zinc-300">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 block mb-1">{t.ehSender}</span>
                      {originalEmailContent.sender}
                    </div>
                  )}
                  {originalEmailContent.recipient && (
                    <div className="text-sm text-zinc-700 dark:text-zinc-300">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 block mb-1">{t.ehRecipient}</span>
                      {originalEmailContent.recipient}
                    </div>
                  )}
                </div>
                {originalEmailContent.subject && (
                  <div className="text-base text-zinc-900 dark:text-zinc-100 mb-5 font-semibold pb-4 border-b border-zinc-200 dark:border-white/[0.07]">
                    <span className="font-mono text-[11px] font-normal uppercase tracking-wider text-zinc-500 block mb-1">{t.ehSubject}</span>
                    {originalEmailContent.subject}
                  </div>
                )}

                <h4 className="font-mono text-[11px] font-medium text-zinc-500 mb-3 uppercase tracking-wider">{t.ehBody}</h4>
                <div className="max-w-none text-sm leading-relaxed">
                  {translatedEmailBody && translatedEmailBody !== originalEmailContent.body ? (
                    <>
                      <p className="font-mono text-[11px] font-medium text-emerald-600 dark:text-emerald-400 mb-2 uppercase tracking-wider">
                        {t.ehTranslatedEmail} ({language})
                      </p>
                      <p className="whitespace-pre-wrap text-zinc-900 dark:text-zinc-100 mb-6">{translatedEmailBody}</p>
                      <p className="font-mono text-[11px] font-medium text-zinc-500 mb-2 uppercase tracking-wider">
                        {t.ehOriginalEmail} ({originalEmailContent.originalLanguage || 'Detected'})
                      </p>
                      <p className="whitespace-pre-wrap text-zinc-600 dark:text-zinc-400">{originalEmailContent.body}</p>
                    </>
                  ) : (
                    <p className="whitespace-pre-wrap text-zinc-800 dark:text-zinc-200">{originalEmailContent.body}</p>
                  )}
                </div>
              </div>
            )}

            {currentStep === EmailHandlingStep.READING_EMAIL && (
              <div className="flex items-center justify-center bg-emerald-500/10 p-4 rounded-xl border border-emerald-500/20 mb-5">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-500 mr-2.5" />
                <span className="text-emerald-700 dark:text-emerald-400 font-medium text-sm">{t.ehReadingEmail}</span>
              </div>
            )}

            {currentStep === EmailHandlingStep.RECORDING_REPLY && (
              <div className="flex items-center justify-center gap-3 p-4 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 mb-5">
                <MicVocal className="w-5 h-5 animate-pulse" />
                <span className="font-medium text-sm">{t.ehRecordingReply}</span>
              </div>
            )}

            {recordedReplyUrl && (
              <div className="flex items-center justify-between bg-zinc-50 dark:bg-[#16191D] p-3.5 rounded-xl border border-zinc-200 dark:border-white/[0.07] mb-5">
                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200 flex items-center gap-2.5">
                  <History className="w-4 h-4 text-zinc-400" />
                  Recorded Reply
                </span>
                <button
                  onClick={toggleRecordedReplyPlayback}
                  className="p-2 rounded-lg bg-emerald-500 text-zinc-950 hover:bg-emerald-600 transition-colors duration-150"
                >
                  {isPlayingRecordedReply ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                <audio
                  ref={audioPlaybackRef}
                  src={recordedReplyUrl || ''}
                  onEnded={() => setIsPlayingRecordedReply(false)}
                  onPlay={() => setIsPlayingRecordedReply(true)}
                  onPause={() => setIsPlayingRecordedReply(false)}
                  className="hidden"
                />
              </div>
            )}

            {currentStep === EmailHandlingStep.TRANSCRIBING_REPLY && transcribedReplyText && (
              <div className="bg-zinc-50 dark:bg-[#16191D] p-5 rounded-xl border border-zinc-200 dark:border-white/[0.07] mb-5">
                <h4 className="text-xs font-mono uppercase tracking-wider text-zinc-500 mb-2">{t.ehTranscribingReply}</h4>
                <p className="text-sm text-zinc-700 dark:text-zinc-300">{transcribedReplyText}</p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 mt-auto pt-5 border-t border-zinc-200 dark:border-white/[0.07]">
              <Button
                onClick={isPlayingTts ? () => { if (ttsAudioRef.current) ttsAudioRef.current.pause(); } : handleReadEmailAloud}
                disabled={currentStep === EmailHandlingStep.RECORDING_REPLY}
                variant="secondary"
                icon={isPlayingTts ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                className="flex-1"
              >
                {isPlayingTts ? t.pauseAudio : t.ehReadEmail}
              </Button>

              {currentStep === EmailHandlingStep.RECORDING_REPLY ? (
                <Button
                  onClick={stopRecordingReply}
                  variant="danger"
                  icon={<Pause className="w-4 h-4" />}
                  className="flex-[2]"
                >
                  {t.ehStopRecording}
                </Button>
              ) : (
                <Button
                  onClick={startRecordingReply}
                  disabled={currentStep === EmailHandlingStep.READING_EMAIL}
                  variant="primary"
                  icon={<MicVocal className="w-4 h-4" />}
                  className="flex-[2]"
                >
                  {recordedReplyUrl ? t.ehReRecord : t.ehReplyByVoice}
                </Button>
              )}
            </div>

            <audio ref={ttsAudioRef} className="hidden" />
          </div>
        );

      case EmailHandlingStep.ANALYZING_REPLY:
      case EmailHandlingStep.DISPLAYING_REPLY:
        return (
          <div className="flex flex-col flex-1 p-6 md:p-8 custom-scrollbar overflow-y-auto w-full max-w-[960px] mx-auto h-full">
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-5 flex items-center gap-2.5">
              <MessageSquareQuote className="w-5 h-5 text-emerald-500" />
              {t.ehDisplayingReply}
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
              <div className="bg-white dark:bg-[#121417] p-5 rounded-xl border border-zinc-200 dark:border-white/[0.07] flex flex-col">
                <h4 className="font-mono text-xs uppercase tracking-wider text-zinc-500 mb-3">
                  {t.ehYourReply}
                </h4>
                <p className="text-sm text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap flex-1 leading-relaxed">
                  {replyAnalysis?.originalReply || transcribedReplyText}
                </p>
                {replyAnalysis && replyAnalysis.originalReply !== currentReplyText && (
                  <Button
                    variant="secondary"
                    size="sm"
                    className="mt-4 self-start"
                    onClick={() => setCurrentReplyText(replyAnalysis.originalReply)}
                  >
                    Use Original
                  </Button>
                )}
              </div>

              {replyAnalysis && (
                <div className="bg-emerald-50/50 dark:bg-emerald-500/[0.05] p-5 rounded-xl border border-emerald-200 dark:border-emerald-500/20 flex flex-col">
                  <h4 className="font-mono text-xs uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-3 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> {t.ehImprovedReply}
                  </h4>
                  <p className="text-sm text-zinc-900 dark:text-zinc-100 whitespace-pre-wrap flex-1 leading-relaxed">
                    {replyAnalysis.improvedReply}
                  </p>
                  {replyAnalysis.improvedReply !== currentReplyText && (
                    <Button
                      variant="primary"
                      size="sm"
                      className="mt-4 self-start"
                      onClick={() => setCurrentReplyText(replyAnalysis.improvedReply)}
                      icon={<Check className="w-3.5 h-3.5" />}
                    >
                      {t.ehUseImproved}
                    </Button>
                  )}
                </div>
              )}
            </div>

            {replyAnalysis && replyAnalysis.suggestions && replyAnalysis.suggestions.length > 0 && (
              <div className="mb-6 p-5 bg-amber-50/60 dark:bg-amber-500/[0.06] rounded-xl border border-amber-200 dark:border-amber-500/20">
                <h4 className="font-mono text-xs uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-3">{t.ehSuggestions}</h4>
                <ul className="space-y-2">
                  {replyAnalysis.suggestions.map((s, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-zinc-700 dark:text-zinc-300">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="bg-white dark:bg-[#121417] p-5 rounded-xl border border-zinc-200 dark:border-white/[0.07] mb-6">
              <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-3 flex items-center gap-2">
                <Send className="w-4 h-4 text-emerald-500" /> Final Draft
              </h4>
              <textarea
                value={currentReplyText || ''}
                onChange={(e) => setCurrentReplyText(e.target.value)}
                className="w-full h-56 p-4 bg-zinc-50 dark:bg-[#0B0C0E] border border-zinc-200 dark:border-white/[0.07] rounded-lg focus:outline-none focus:border-emerald-500 text-zinc-900 dark:text-zinc-100 text-base sm:text-sm leading-relaxed resize-none transition-colors duration-150"
                placeholder={t.ehPlaceholderReply}
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mt-auto pt-5 border-t border-zinc-200 dark:border-white/[0.07]">
              <Button
                onClick={resetAllStates}
                variant="secondary"
                icon={<MailPlus className="w-4 h-4" />}
                className="flex-1"
              >
                New Email
              </Button>
              <Button
                onClick={() => {
                  const subject = `Re: ${originalEmailContent?.subject || ''}`;
                  const body = currentReplyText || '';
                  if (body && navigator.clipboard) {
                    navigator.clipboard.writeText(body).catch(() => {});
                  }
                  const a = document.createElement('a');
                  a.href = `mailto:${originalEmailContent?.sender || ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
                  a.click();
                  addToast('success', 'Opening email client...');
                }}
                variant="primary"
                icon={<Send className="w-4 h-4" />}
                className="flex-[2]"
              >
                {t.ehSendEmail}
              </Button>
            </div>
          </div>
        );
    }
  };

  return (
    <div
      data-section="ailab"
      className="fixed inset-0 z-[100] bg-[var(--bg-base)] studio-atmosphere w-full h-[100dvh] flex flex-col overflow-hidden animate-tab-enter"
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)', paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="h-[52px] px-4 sm:px-5 border-b border-[var(--border-hairline)] flex justify-between items-center bg-[var(--bg-surface)] flex-shrink-0">
        <h3 className="font-display font-semibold text-[var(--text-primary)] flex items-center gap-2.5 text-sm truncate">
          <Mail className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent-ailab)' }} />
          <span className="truncate">{t.emailHandlingTitle}</span>
        </h3>
        <button
          onClick={onClose}
          aria-label="Close"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-[var(--bg-raised)] rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors duration-150 flex-shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col min-h-0">
        {renderContent()}
      </div>
    </div>
  );
};

