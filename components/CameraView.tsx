'use client';

import { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import { EmotionDetection, FaceQuality } from '@/lib/types';

interface CameraViewProps {
  onFrame?: (detection: EmotionDetection | null) => void;
  onQualityChange?: (quality: FaceQuality) => void;
  isActive: boolean;
  targetFPS?: number;
}

export interface CameraViewHandle {
  getVideoElement: () => HTMLVideoElement | null;
  getCanvasElement: () => HTMLCanvasElement | null;
}

const CameraView = forwardRef<CameraViewHandle, CameraViewProps>(({
  onFrame,
  onQualityChange,
  isActive,
  targetFPS = 8,
}, ref) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);
  const [fps, setFps] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isActive) {
      stopCamera();
      return;
    }

    startCamera();
    return () => {
      stopCamera();
    };
  }, [isActive]);

  const startCamera = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      startFrameCapture();
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError('Failed to access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const startFrameCapture = () => {
    const frameInterval = 1000 / targetFPS;

    const captureFrame = (timestamp: number) => {
      if (!videoRef.current || !isActive) return;

      const elapsed = timestamp - lastFrameTimeRef.current;
      if (elapsed >= frameInterval) {
        // Calculate FPS
        const currentFPS = Math.round(1000 / elapsed);
        setFps(currentFPS);

        // Resize canvas to match video
        if (canvasRef.current && videoRef.current) {
          canvasRef.current.width = videoRef.current.videoWidth || 640;
          canvasRef.current.height = videoRef.current.videoHeight || 480;
        }

        lastFrameTimeRef.current = timestamp;
      }

      animationFrameRef.current = requestAnimationFrame(captureFrame);
    };

    animationFrameRef.current = requestAnimationFrame(captureFrame);
  };

  useImperativeHandle(ref, () => ({
    getVideoElement: () => videoRef.current,
    getCanvasElement: () => canvasRef.current,
  }));

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
        />
        <canvas
          ref={canvasRef}
          className="absolute top-0 left-0 w-full h-full pointer-events-none"
        />
        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-red-900/50 text-white p-4">
            <p className="text-center">{error}</p>
          </div>
        )}
        {isActive && !error && (
          <div className="absolute top-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-sm">
            {fps} FPS
          </div>
        )}
      </div>
    </div>
  );
});

CameraView.displayName = 'CameraView';

export default CameraView;

