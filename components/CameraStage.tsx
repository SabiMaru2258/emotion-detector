'use client';

import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { EmotionDetection } from '@/lib/types';
import { emotionLabels } from '@/lib/theme';

interface CameraStageProps {
  stream: MediaStream | null;
  isMirrored: boolean;
  isActive: boolean;
  detection: EmotionDetection | null;
  fps: number;
  onVideoReady?: (video: HTMLVideoElement) => void;
  onCanvasReady?: (canvas: HTMLCanvasElement) => void;
}

export interface CameraStageHandle {
  getVideoElement: () => HTMLVideoElement | null;
  getCanvasElement: () => HTMLCanvasElement | null;
}

const CameraStage = forwardRef<CameraStageHandle, CameraStageProps>(
  ({ stream, isMirrored, isActive, detection, fps, onVideoReady, onCanvasReady }, ref) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useImperativeHandle(ref, () => ({
      getVideoElement: () => videoRef.current,
      getCanvasElement: () => canvasRef.current,
    }));

    useEffect(() => {
      if (videoRef.current && stream) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(console.error);
        if (onVideoReady) {
          videoRef.current.addEventListener('loadedmetadata', () => {
            if (videoRef.current && onVideoReady) {
              onVideoReady(videoRef.current);
            }
          });
        }
      }
    }, [stream, onVideoReady]);

    useEffect(() => {
      if (canvasRef.current && videoRef.current && onCanvasReady) {
        onCanvasReady(canvasRef.current);
      }
    }, [onCanvasReady]);

    const faceDetected = detection?.faceDetected ?? false;
    const emotion = detection?.emotion ?? 'neutral';
    const confidence = detection?.confidence ?? 0;

    return (
      <div ref={containerRef} className="relative w-full aspect-video rounded-xl overflow-hidden bg-black shadow-lg">
        {/* Video */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`w-full h-full object-cover ${isMirrored ? 'scale-x-[-1]' : ''}`}
        />

        {/* Canvas Overlay */}
        <canvas
          ref={canvasRef}
          className={`absolute top-0 left-0 w-full h-full pointer-events-none ${isMirrored ? 'scale-x-[-1]' : ''}`}
        />

        {/* HUD Overlay */}
        {isActive && (
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
            {/* Top HUD */}
            <div className="absolute top-3 left-3 right-3 flex items-start justify-between">
              <div className="glass rounded-lg px-3 py-1.5 flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${faceDetected ? 'bg-status-online animate-pulse' : 'bg-status-offline'}`} />
                <span className="text-xs font-medium">
                  {faceDetected ? 'FACE LOCKED' : 'SEARCHING...'}
                </span>
              </div>

              <div className="glass rounded-lg px-3 py-1.5">
                <span className="text-xs font-mono text-text-secondary">{fps} FPS</span>
              </div>
            </div>

            {/* Center Emotion Label */}
            {faceDetected && (
              <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 glass rounded-lg px-4 py-2">
                <div className="text-center">
                  <div className="text-lg font-bold">{emotionLabels[emotion]}</div>
                  <div className="text-xs text-text-secondary mt-1">
                    {Math.round(confidence * 100)}% confidence
                  </div>
                </div>
              </div>
            )}

            {/* Face Count Warning */}
            {detection && detection.faceCount > 1 && (
              <div className="absolute top-16 left-3 glass rounded-lg px-3 py-1.5 bg-status-warning/20 border border-status-warning/50">
                <span className="text-xs text-status-warning">
                  ⚠️ {detection.faceCount} faces detected
                </span>
              </div>
            )}
          </div>
        )}

        {/* Inactive State */}
        {!isActive && (
          <div className="absolute inset-0 flex items-center justify-center bg-bg-overlay">
            <div className="text-center">
              <div className="text-4xl mb-2">📹</div>
              <p className="text-text-secondary">Camera ready</p>
            </div>
          </div>
        )}
      </div>
    );
  }
);

CameraStage.displayName = 'CameraStage';

export default CameraStage;

