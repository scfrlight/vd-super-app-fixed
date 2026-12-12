import React, { useRef, useState, useEffect, useCallback } from 'react';
import { X, Camera, Check, AlertCircle, Loader2 } from './Icons';
import { Button } from './Button';

interface CameraCaptureModalProps {
  onCapture: (file: File) => void;
  onClose: () => void;
}

export const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const stopActiveStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    stopActiveStream();
    setIsInitializing(true);
    setError(null);
    try {
      let constraints: MediaStreamConstraints = {
        video: {
          facingMode: 'environment',
          width: { ideal: 1920, max: 1920 },
          height: { ideal: 1080, max: 1080 },
        },
      };

      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = mediaStream;
        if (videoRef.current) videoRef.current.srcObject = mediaStream;
      } catch {
        constraints = {
          video: {
            facingMode: 'user',
            width: { ideal: 1280, max: 1920 },
            height: { ideal: 720, max: 1080 },
          },
        };
        const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = mediaStream;
        if (videoRef.current) videoRef.current.srcObject = mediaStream;
      }
    } catch (err: any) {
      let msg = 'Could not access the camera.';
      if (err.name === 'NotAllowedError') msg = 'Camera access denied. Please allow permissions.';
      if (err.name === 'NotFoundError') msg = 'No camera found on this device.';
      if (err.name === 'NotReadableError') msg = 'Camera is already in use by another application.';
      setError(msg);
    } finally {
      setIsInitializing(false);
    }
  }, [stopActiveStream]);

  useEffect(() => {
    startCamera();
    return () => {
      stopActiveStream();
    };
  }, [startCamera, stopActiveStream]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        setCapturedImage(canvas.toDataURL('image/jpeg', 0.9));
      }
    }
  };

  const handleConfirm = () => {
    if (capturedImage) {
      fetch(capturedImage)
        .then((res) => res.blob())
        .then((blob) => {
          const file = new File([blob], `camera-capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
          onCapture(file);
        });
    }
  };

  return (
    <div
      data-section="files"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--bg-base)] w-full h-[100dvh] overflow-hidden animate-tab-enter"
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)', paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="relative bg-[var(--bg-surface)] w-full h-full flex flex-col overflow-hidden">
        <div className="h-[52px] px-4 sm:px-5 flex items-center justify-between bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] flex-shrink-0">
          <h3 className="font-display text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2 truncate">
            <Camera className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent-files)' }} />
            <span className="truncate">Снимок камеры</span>
          </h3>
          <button
            onClick={onClose}
            aria-label="Close"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-[var(--bg-raised)] rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative flex-1 bg-[#121110] flex items-center justify-center overflow-hidden min-h-[300px]">
          {error ? (
            <div className="text-center p-6 text-[#F3EEE7]">
              <AlertCircle className="w-8 h-8 text-[#F26B5B] mx-auto mb-3" />
              <p className="text-sm">{error}</p>
              <Button variant="secondary" onClick={startCamera} className="mt-4">
                Повторить
              </Button>
            </div>
          ) : capturedImage ? (
            <img src={capturedImage} alt="Captured" className="max-w-full max-h-full object-contain" />
          ) : (
            <>
              {isInitializing && (
                <div className="absolute inset-0 flex items-center justify-center z-10 bg-[#121110]/70">
                  <Loader2 className="w-6 h-6 animate-spin text-[#F2A93B]" />
                </div>
              )}
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-contain" />
            </>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        <div className="p-4 bg-[var(--bg-surface)] border-t border-[var(--border-hairline)]">
          {capturedImage ? (
            <div className="flex gap-3 max-w-md mx-auto">
              <Button variant="secondary" onClick={() => setCapturedImage(null)} className="flex-1">
                Переснять
              </Button>
              <Button onClick={handleConfirm} className="flex-1" icon={<Check className="w-4 h-4" />}>
                Использовать
              </Button>
            </div>
          ) : (
            <div className="flex justify-center">
              <button
                onClick={handleCapture}
                disabled={isInitializing || !!error}
                className="w-14 h-14 rounded-full border-2 border-[var(--border-strong)] flex items-center justify-center hover:border-[var(--accent-files)] transition-colors disabled:opacity-40 active:scale-95"
                aria-label="Capture photo"
              >
                <div className="w-10 h-10 rounded-full" style={{ backgroundColor: 'var(--accent-files-solid)' }} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};