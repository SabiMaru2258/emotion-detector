'use client';

import { EmotionDetection, FaceQuality } from '@/lib/types';
import { emotionLabels, emotionGradients } from '@/lib/theme';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface SignalPanelProps {
  detection: EmotionDetection | null;
  quality: FaceQuality;
  isActive: boolean;
}

export default function SignalPanel({ detection, quality, isActive }: SignalPanelProps) {
  const [animatedConfidence, setAnimatedConfidence] = useState(0);
  const [stableEmotion, setStableEmotion] = useState<string | null>(null);

  useEffect(() => {
    if (detection?.confidence) {
      const target = Math.round(detection.confidence * 100);
      const duration = 300;
      const steps = 20;
      const increment = (target - animatedConfidence) / steps;
      let current = animatedConfidence;

      const timer = setInterval(() => {
        current += increment;
        if (
          (increment > 0 && current >= target) ||
          (increment < 0 && current <= target)
        ) {
          current = target;
          clearInterval(timer);
        }
        setAnimatedConfidence(Math.round(current));
      }, duration / steps);

      return () => clearInterval(timer);
    } else {
      setAnimatedConfidence(0);
    }
  }, [detection?.confidence]);

  // Only update stable emotion when confidence is high and stable
  useEffect(() => {
    if (detection && detection.faceDetected && detection.confidence > 0.6) {
      const timer = setTimeout(() => {
        setStableEmotion(detection.emotion);
      }, 500); // Wait 500ms for stability
      return () => clearTimeout(timer);
    } else {
      setStableEmotion(null);
    }
  }, [detection]);

  if (!isActive) {
    return (
      <div className="glass rounded-xl p-6 border border-border-color">
        <h3 className="text-sm font-semibold text-text-secondary mb-4 uppercase tracking-wide">
          Signal Panel
        </h3>
        <div className="text-center py-8 text-text-muted">Detection not active</div>
      </div>
    );
  }

  if (!detection || !detection.faceDetected) {
    return (
      <div className="glass rounded-xl p-6 border border-border-color">
        <h3 className="text-sm font-semibold text-text-secondary mb-4 uppercase tracking-wide">
          Signal Panel
        </h3>
        <div className="text-center py-8">
          <div className="text-4xl mb-2">🔍</div>
          <p className="text-text-secondary">No face detected</p>
          <p className="text-xs text-text-muted mt-2">Position yourself in front of the camera</p>
        </div>
      </div>
    );
  }

  const emotion = stableEmotion || detection.emotion;
  const gradientClass = emotionGradients[emotion as keyof typeof emotionGradients] || 'emotion-gradient-neutral';

  return (
    <div className="glass rounded-xl p-6 border border-border-color space-y-6">
      <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wide">
        Signal Panel
      </h3>

      {/* Current Emotion Card */}
      <motion.div
        key={emotion}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`${gradientClass} rounded-xl p-6 text-center shadow-lg`}
      >
        <div className="text-5xl mb-3">{emotionLabels[emotion as keyof typeof emotionLabels]?.split(' ')[0]}</div>
        <div className="text-xl font-bold">{emotionLabels[emotion as keyof typeof emotionLabels]}</div>
      </motion.div>

      {/* Confidence Gauge */}
      <div>
        <div className="flex justify-between text-sm mb-2">
          <span className="text-text-secondary">Confidence</span>
          <span className="font-semibold">{animatedConfidence}%</span>
        </div>
        <div className="w-full bg-bg-secondary rounded-full h-3 overflow-hidden">
          <motion.div
            className={`h-full ${gradientClass}`}
            initial={{ width: 0 }}
            animate={{ width: `${animatedConfidence}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Face Quality Warnings */}
      {(quality.tooSmall || quality.tooDark || quality.tooBlurry) && (
        <div className="space-y-2">
          {quality.tooSmall && (
            <div className="flex items-center gap-2 text-sm text-status-warning">
              <span>💡</span>
              <span>Move closer to camera</span>
            </div>
          )}
          {quality.tooDark && (
            <div className="flex items-center gap-2 text-sm text-status-warning">
              <span>💡</span>
              <span>Improve lighting</span>
            </div>
          )}
          {quality.tooBlurry && (
            <div className="flex items-center gap-2 text-sm text-status-warning">
              <span>💡</span>
              <span>Hold still for better detection</span>
            </div>
          )}
        </div>
      )}

      {quality.score > 0.7 && !quality.tooSmall && !quality.tooDark && !quality.tooBlurry && (
        <div className="flex items-center gap-2 text-sm text-status-online">
          <span>✓</span>
          <span>Good quality signal</span>
        </div>
      )}
    </div>
  );
}

