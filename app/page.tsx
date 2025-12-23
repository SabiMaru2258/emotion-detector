'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import TopBar from '@/components/TopBar';
import CameraStage, { CameraStageHandle } from '@/components/CameraStage';
import ControlDock from '@/components/ControlDock';
import SignalPanel from '@/components/SignalPanel';
import TimelineStrip from '@/components/TimelineStrip';
import SettingsPanel from '@/components/SettingsPanel';
import LoadingSpinner from '@/components/LoadingSpinner';
import { EmotionEngine } from '@/lib/emotionEngine';
import { EmotionSmoother } from '@/lib/smoothing';
import { SessionTracker } from '@/lib/session';
import { useCameraController } from '@/hooks/useCameraController';
import { EmotionDetection, SessionSummary, PrivacyMode, FaceQuality } from '@/lib/types';
import { initTheme, setEmotionAccent } from '@/lib/theme';

export default function Dashboard() {
  const [isActive, setIsActive] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [currentDetection, setCurrentDetection] = useState<EmotionDetection | null>(null);
  const [faceQuality, setFaceQuality] = useState<FaceQuality>({
    tooSmall: false,
    tooDark: false,
    tooBlurry: false,
    score: 0,
  });
  const [sessionSummary, setSessionSummary] = useState<SessionSummary | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [privacyMode, setPrivacyMode] = useState<PrivacyMode>('on-device');
  const [lowPowerMode, setLowPowerMode] = useState(false);
  const [targetFPS, setTargetFPS] = useState(8);
  const [fps, setFps] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [stableEmotion, setStableEmotion] = useState<string | null>(null);

  const engineRef = useRef<EmotionEngine | null>(null);
  const smootherRef = useRef<EmotionSmoother | null>(null);
  const trackerRef = useRef<SessionTracker | null>(null);
  const cameraStageRef = useRef<CameraStageHandle>(null);
  const inferenceIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastInferenceTimeRef = useRef<number>(0);
  const fpsCounterRef = useRef<number>(0);
  const fpsTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastStableEmotionRef = useRef<string | null>(null);
  const stableCountRef = useRef<number>(0);

  const cameraController = useCameraController();

  // Initialize theme
  useEffect(() => {
    initTheme();
  }, []);

  // Start camera when component mounts
  useEffect(() => {
    cameraController.startCamera(undefined, 'user');
    return () => {
      cameraController.stopCamera();
    };
  }, []);

  // Initialize engine and load models
  useEffect(() => {
    engineRef.current = new EmotionEngine();
    smootherRef.current = new EmotionSmoother(5, 0.6, 3);
    trackerRef.current = new SessionTracker();

    const loadModels = async () => {
      try {
        setIsLoading(true);
        setLoadingProgress(0);

        const progressInterval = setInterval(() => {
          const progress = engineRef.current?.getLoadingProgress() || 0;
          setLoadingProgress(progress);
        }, 100);

        await engineRef.current!.loadModels();

        clearInterval(progressInterval);
        setLoadingProgress(100);
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to load models:', error);
        setIsLoading(false);
        setLoadingProgress(0);
      }
    };

    loadModels();

    return () => {
      if (inferenceIntervalRef.current) {
        clearInterval(inferenceIntervalRef.current);
      }
      if (fpsTimerRef.current) {
        clearInterval(fpsTimerRef.current);
      }
    };
  }, []);

  // FPS counter
  useEffect(() => {
    if (isActive) {
      fpsTimerRef.current = setInterval(() => {
        setFps(fpsCounterRef.current);
        fpsCounterRef.current = 0;
      }, 1000);
    } else {
      if (fpsTimerRef.current) {
        clearInterval(fpsTimerRef.current);
        fpsTimerRef.current = null;
      }
      setFps(0);
    }
    return () => {
      if (fpsTimerRef.current) {
        clearInterval(fpsTimerRef.current);
      }
    };
  }, [isActive]);

  // Emotion detection loop
  useEffect(() => {
    const videoElement = cameraStageRef.current?.getVideoElement();
    const canvasElement = cameraStageRef.current?.getCanvasElement();

    if (!isActive || !engineRef.current?.isModelsLoaded() || !videoElement || !cameraController.stream) {
      if (inferenceIntervalRef.current) {
        clearInterval(inferenceIntervalRef.current);
        inferenceIntervalRef.current = null;
      }
      return;
    }

    const interval = 1000 / targetFPS;

    const runInference = async () => {
      const now = Date.now();
      if (now - lastInferenceTimeRef.current < interval) return;
      lastInferenceTimeRef.current = now;

      try {
        const detection = await engineRef.current!.detectEmotion(videoElement, canvasElement || undefined);

        if (detection) {
          fpsCounterRef.current++;

          // Assess face quality
          const quality = engineRef.current!.assessFaceQuality(videoElement, detection);
          setFaceQuality(quality);

          // Apply smoothing
          const smoothed = smootherRef.current!.addDetection(detection);
          if (smoothed) {
            setCurrentDetection(smoothed);

            // Track stable emotion for accent updates
            if (smoothed.emotion === lastStableEmotionRef.current) {
              stableCountRef.current++;
            } else {
              stableCountRef.current = 1;
              lastStableEmotionRef.current = smoothed.emotion;
            }

            // Only update accent when stable for 5 frames or high confidence
            if (stableCountRef.current >= 5 || smoothed.confidence > 0.8) {
              setStableEmotion(smoothed.emotion);
              setEmotionAccent(smoothed.emotion);
            }

            // Add to session tracker (throttled)
            trackerRef.current!.addEvent({
              timestamp: smoothed.timestamp,
              emotion: smoothed.emotion,
              confidence: smoothed.confidence,
              faceDetected: true,
            });
          } else {
            setCurrentDetection(detection);
          }
        } else {
          setCurrentDetection({
            emotion: 'neutral',
            confidence: 0,
            timestamp: Date.now(),
            faceDetected: false,
            faceCount: 0,
          });
        }
      } catch (error) {
        console.error('Inference error:', error);
      }
    };

    inferenceIntervalRef.current = setInterval(runInference, interval);
    runInference();

    return () => {
      if (inferenceIntervalRef.current) {
        clearInterval(inferenceIntervalRef.current);
        inferenceIntervalRef.current = null;
      }
    };
  }, [isActive, targetFPS, cameraController.stream]);

  const handleStart = useCallback(() => {
    if (!engineRef.current?.isModelsLoaded()) {
      alert('Models are still loading. Please wait.');
      return;
    }
    smootherRef.current?.reset();
    trackerRef.current?.reset();
    setCurrentDetection(null);
    setSessionSummary(null);
    setStableEmotion(null);
    stableCountRef.current = 0;
    lastStableEmotionRef.current = null;
    setIsActive(true);
  }, []);

  const handleStop = useCallback(() => {
    setIsActive(false);
    if (trackerRef.current) {
      const summary = trackerRef.current.getSummary();
      setSessionSummary(summary);
    }
  }, []);

  const handleExportJSON = useCallback(() => {
    if (!trackerRef.current) return;
    const json = trackerRef.current.exportJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `emotion-session-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const handleExportCSV = useCallback(() => {
    if (!trackerRef.current) return;
    const csv = trackerRef.current.exportCSV();
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `emotion-session-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const handleSaveSummary = useCallback(async (summary: SessionSummary) => {
    if (privacyMode === 'on-device') {
      alert('Please enable "Save Summaries" mode in settings to save to server.');
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startedAt: new Date(summary.startedAt).toISOString(),
          endedAt: summary.endedAt ? new Date(summary.endedAt).toISOString() : null,
          summaryJson: JSON.stringify(summary),
        }),
      });

      if (!response.ok) throw new Error('Failed to save session');
      alert('Session saved successfully!');
    } catch (error) {
      console.error('Error saving session:', error);
      alert('Failed to save session. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }, [privacyMode]);

  const handleDeviceSelect = useCallback(
    async (deviceId: string) => {
      await cameraController.startCamera(deviceId);
    },
    [cameraController]
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner
          message="Loading emotion detection models... This may take a minute on first load."
          progress={loadingProgress}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-primary">
      <TopBar
        privacyMode={privacyMode}
        isActive={isActive}
        onSettingsOpen={() => setSettingsOpen(true)}
      />

      <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Camera Stage */}
          <div className="lg:col-span-8 space-y-4">
            <CameraStage
              ref={cameraStageRef}
              stream={cameraController.stream}
              isMirrored={cameraController.isMirrored}
              isActive={isActive}
              detection={currentDetection}
              fps={fps}
            />

            <ControlDock
              isActive={isActive}
              onStart={handleStart}
              onStop={handleStop}
              onExportJSON={handleExportJSON}
              onExportCSV={handleExportCSV}
              onFlipCamera={cameraController.switchCamera}
              onToggleMirror={cameraController.toggleMirror}
              isMirrored={cameraController.isMirrored}
              canFlipCamera={cameraController.devices.length > 1 || cameraController.facingMode !== null}
              sessionSummary={sessionSummary || undefined}
            />
          </div>

          {/* Signal Panel */}
          <div className="lg:col-span-4">
            <SignalPanel detection={currentDetection} quality={faceQuality} isActive={isActive} />
          </div>
        </div>

        {/* Timeline Strip */}
        <div className="mt-6">
          <TimelineStrip
            events={sessionSummary?.events || []}
            emotionDistribution={sessionSummary?.emotionDistribution}
          />
        </div>
      </div>

      {/* Settings Panel */}
      <SettingsPanel
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        privacyMode={privacyMode}
        onPrivacyModeChange={setPrivacyMode}
        lowPowerMode={lowPowerMode}
        onLowPowerModeChange={(enabled) => {
          setLowPowerMode(enabled);
          setTargetFPS(enabled ? 3 : 8);
        }}
        targetFPS={targetFPS}
        onTargetFPSChange={setTargetFPS}
        cameraDevices={cameraController.devices}
        currentDeviceId={cameraController.currentDeviceId}
        onDeviceSelect={handleDeviceSelect}
        onFlipCamera={cameraController.switchCamera}
        canFlipCamera={cameraController.devices.length > 1 || cameraController.facingMode !== null}
        isMirrored={cameraController.isMirrored}
        onToggleMirror={cameraController.toggleMirror}
      />
    </div>
  );
}
