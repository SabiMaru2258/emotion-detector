'use client';

import { Emotion, EmotionDetection, FaceQuality } from '@/lib/types';
import { useEffect, useState } from 'react';

interface EmotionCardProps {
  detection: EmotionDetection | null;
  quality: FaceQuality;
  isActive: boolean;
}

const emotionColors: Record<Emotion, string> = {
  happy: 'bg-yellow-500',
  sad: 'bg-blue-500',
  angry: 'bg-red-500',
  surprised: 'bg-purple-500',
  neutral: 'bg-gray-500',
  fear: 'bg-orange-500',
  disgust: 'bg-green-500',
};

const emotionLabels: Record<Emotion, string> = {
  happy: '😊 Happy',
  sad: '😢 Sad',
  angry: '😠 Angry',
  surprised: '😲 Surprised',
  neutral: '😐 Neutral',
  fear: '😨 Fear',
  disgust: '🤢 Disgust',
};

export default function EmotionCard({ detection, quality, isActive }: EmotionCardProps) {
  const [animatedConfidence, setAnimatedConfidence] = useState(0);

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

  if (!isActive) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-gray-200">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Current Emotion</h3>
        <div className="text-center py-8">
          <p className="text-gray-500">Detection not active</p>
        </div>
      </div>
    );
  }

  if (!detection || !detection.faceDetected) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-gray-200">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Current Emotion</h3>
        <div className="text-center py-8">
          <p className="text-gray-500 text-lg">No face detected</p>
          <p className="text-sm text-gray-400 mt-2">
            Please position yourself in front of the camera
          </p>
        </div>
      </div>
    );
  }

  const emotion = detection.emotion;
  const colorClass = emotionColors[emotion];
  const label = emotionLabels[emotion];

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-gray-200">
      <h3 className="text-lg font-semibold text-gray-700 mb-4">Current Emotion</h3>
      
      <div className="text-center mb-6">
        <div
          className={`${colorClass} w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center text-4xl shadow-lg transition-all duration-300`}
        >
          {label.split(' ')[0]}
        </div>
        <h2 className="text-2xl font-bold text-gray-800">{label}</h2>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>Confidence</span>
            <span className="font-semibold">{animatedConfidence}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className={`${colorClass} h-3 rounded-full transition-all duration-300`}
              style={{ width: `${animatedConfidence}%` }}
            />
          </div>
        </div>

        {detection.faceCount > 1 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded p-2 text-sm text-yellow-800">
            ⚠️ {detection.faceCount} faces detected. Tracking largest face.
          </div>
        )}

        <div className="pt-2 border-t border-gray-200">
          <p className="text-xs text-gray-500 mb-2">Face Quality</p>
          <div className="space-y-1">
            {quality.tooSmall && (
              <p className="text-xs text-amber-600">💡 Move closer to the camera</p>
            )}
            {quality.tooDark && (
              <p className="text-xs text-amber-600">💡 Improve lighting</p>
            )}
            {quality.tooBlurry && (
              <p className="text-xs text-amber-600">💡 Hold still for better detection</p>
            )}
            {quality.score > 0.7 && !quality.tooSmall && !quality.tooDark && !quality.tooBlurry && (
              <p className="text-xs text-green-600">✓ Good quality</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

