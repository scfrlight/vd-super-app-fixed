import React, { useEffect, useRef, useState } from 'react';
import { X, Mic, MicOff, Zap } from './Icons';
import { base64ToUint8Array } from '../services/geminiService';

interface GeminiLiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  systemInstruction?: string;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer, data.byteOffset, Math.floor(data.byteLength / 2));
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const GeminiLiveModal: React.FC<GeminiLiveModalProps> = ({ isOpen, onClose, systemInstruction }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isMicOn, setIsMicOn] = useState(true);
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isMicOnRef = useRef(true);
  const wsRef = useRef<WebSocket | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);

  useEffect(() => {
    isMicOnRef.current = isMicOn;
  }, [isMicOn]);

  useEffect(() => {
    if (isOpen) {
      void startSession();
    } else {
      stopSession();
    }
    return () => stopSession();
  }, [isOpen]);

  const stopPlayback = () => {
    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
      } catch {
        // Ignore
      }
    }
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  };

  const startSession = async () => {
    setErrorMessage(null);
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const inputCtx = new AudioContextClass({ sampleRate: 16000 });
      const outputCtx = new AudioContextClass({ sampleRate: 24000 });
      inputAudioContextRef.current = inputCtx;
      outputAudioContextRef.current = outputCtx;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const source = inputCtx.createMediaStreamSource(stream);
      const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
      sourceRef.current = source;
      processorRef.current = scriptProcessor;

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/live`);
      wsRef.current = ws;

      ws.onopen = () => {
        ws.send(JSON.stringify({ type: 'start', systemInstruction }));
      };

      ws.onmessage = async (event) => {
        try {
          const msg = JSON.parse(event.data as string) as {
            connected?: boolean;
            audio?: string;
            interrupted?: boolean;
            error?: string;
            closed?: boolean;
          };

          if (msg.connected) {
            setIsConnected(true);
            setErrorMessage(null);
          }

          if (msg.error) {
            setErrorMessage(msg.error);
            setIsConnected(false);
          }

          if (msg.interrupted) {
            stopPlayback();
          }

          if (msg.audio && outputAudioContextRef.current) {
            const ctx = outputAudioContextRef.current;
            const uint8Array = await base64ToUint8Array(msg.audio);
            const audioBuffer = await decodeAudioData(uint8Array, ctx, 24000, 1);

            const src = ctx.createBufferSource();
            src.buffer = audioBuffer;
            src.connect(ctx.destination);
            activeSourcesRef.current.add(src);
            src.onended = () => {
              activeSourcesRef.current.delete(src);
            };

            const now = ctx.currentTime;
            const start = Math.max(now, nextStartTimeRef.current);
            src.start(start);
            nextStartTimeRef.current = start + audioBuffer.duration;

            setVolumeLevel(0.25);
            setTimeout(() => setVolumeLevel(0.05), 200);
          }

          if (msg.closed) {
            setIsConnected(false);
          }
        } catch (e) {
          console.error('Live message handling error:', e);
        }
      };

      ws.onerror = () => {
        setErrorMessage('Live connection error.');
        setIsConnected(false);
      };

      ws.onclose = () => {
        setIsConnected(false);
      };

      scriptProcessor.onaudioprocess = (e) => {
        if (!isMicOnRef.current) return;
        const inputData = e.inputBuffer.getChannelData(0);

        let sum = 0;
        for (let i = 0; i < inputData.length; i++) sum += Math.abs(inputData[i]);
        setVolumeLevel(Math.min(0.45, (sum / inputData.length) * 18));

        const pcmData = new Int16Array(inputData.length);
        for (let i = 0; i < inputData.length; i++) {
          const s = Math.max(-1, Math.min(1, inputData[i]));
          pcmData[i] = s * 32768;
        }

        const blob = new Blob([pcmData.buffer], { type: 'application/octet-stream' });
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string' && wsRef.current?.readyState === WebSocket.OPEN) {
            const base64 = reader.result.split(',')[1];
            wsRef.current.send(JSON.stringify({ audio: base64 }));
          }
        };
        reader.readAsDataURL(blob);
      };

      source.connect(scriptProcessor);
      scriptProcessor.connect(inputCtx.destination);
    } catch (e: any) {
      setErrorMessage(e?.message || 'Could not start live audio session.');
    }
  };

  const stopSession = () => {
    stopPlayback();

    if (processorRef.current) {
      processorRef.current.onaudioprocess = null;
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // Ignore
      }
      wsRef.current = null;
    }
    if (inputAudioContextRef.current) {
      void inputAudioContextRef.current.close();
      inputAudioContextRef.current = null;
    }
    if (outputAudioContextRef.current) {
      void outputAudioContextRef.current.close();
      outputAudioContextRef.current = null;
    }
    setIsConnected(false);
    setVolumeLevel(0);
  };

  if (!isOpen) return null;

  return (
    <div
      data-section="mic"
      className="fixed inset-0 z-[150] flex items-center justify-center bg-[#121110]/95 backdrop-blur-md w-full h-[100dvh] overflow-hidden animate-tab-enter"
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)', paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="relative w-full h-full flex flex-col items-center justify-center p-6 sm:p-8 overflow-y-auto">
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-[#1A1816] border border-[rgba(255,245,230,0.12)] hover:bg-[#221F1C] text-[#A8A097] hover:text-[#F3EEE7] transition-colors z-50"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="relative flex items-center justify-center">
          <div
            className="w-40 h-40 rounded-full border border-[#F26B5B]/45 bg-[#F26B5B]/10 transition-transform duration-100 ease-out flex items-center justify-center"
            style={{
              transform: `scale(${1 + volumeLevel})`,
              opacity: isConnected ? 1 : 0.45,
            }}
          >
            <Zap className={`w-12 h-12 text-[#F26B5B] ${isConnected ? '' : 'opacity-50'}`} />
          </div>
        </div>

        <h2 className="mt-8 font-display text-xl font-semibold text-[#F3EEE7] tracking-tight text-center">Gemini Live</h2>
        <p className={`mt-2 text-xs font-mono text-center max-w-md ${errorMessage ? 'text-[#F26B5B]' : 'text-[#A8A097]'}`}>
          {errorMessage || (isConnected ? 'Слушаю…' : 'Подключение…')}
        </p>

        <div className="mt-8 flex gap-4">
          <button
            onClick={() => setIsMicOn(!isMicOn)}
            className={`p-4 rounded-full transition-all duration-150 active:scale-95 border ${
              isMicOn
                ? 'bg-[#F26B5B] text-[#121110] border-[#F26B5B] hover:brightness-105'
                : 'bg-[#F26B5B]/15 text-[#F26B5B] border-[#F26B5B]/30 hover:bg-[#F26B5B]/25'
            }`}
          >
            {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </div>
  );
};
