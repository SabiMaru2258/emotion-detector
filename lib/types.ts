export type Emotion = 'happy' | 'sad' | 'angry' | 'surprised' | 'neutral' | 'fear' | 'disgust';

export interface EmotionDetection {
  emotion: Emotion;
  confidence: number;
  timestamp: number;
  faceDetected: boolean;
  faceCount: number;
}

export interface SessionEvent {
  timestamp: number;
  emotion: Emotion;
  confidence: number;
  faceDetected: boolean;
}

export interface SessionSummary {
  sessionId: string;
  startedAt: number;
  endedAt?: number;
  duration: number;
  totalEvents: number;
  mostFrequentEmotion: Emotion;
  averageConfidence: number;
  emotionDistribution: Record<Emotion, number>;
  emotionPercentages: Record<Emotion, number>;
  peaks: Array<{
    timestamp: number;
    emotion: Emotion;
    confidence: number;
  }>;
  events: SessionEvent[];
}

export interface FaceQuality {
  tooSmall: boolean;
  tooDark: boolean;
  tooBlurry: boolean;
  score: number; // 0-1, higher is better
}

export type PrivacyMode = 'on-device' | 'save-summaries' | 'save-timeline';

