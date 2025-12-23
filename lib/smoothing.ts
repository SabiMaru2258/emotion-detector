import { Emotion, EmotionDetection } from './types';

export class EmotionSmoother {
  private history: EmotionDetection[] = [];
  private readonly windowSize: number;
  private readonly confidenceThreshold: number;
  private readonly stabilityFrames: number;
  private stableCount: number = 0;
  private lastStableEmotion: Emotion | null = null;

  constructor(
    windowSize: number = 5,
    confidenceThreshold: number = 0.6,
    stabilityFrames: number = 3
  ) {
    this.windowSize = windowSize;
    this.confidenceThreshold = confidenceThreshold;
    this.stabilityFrames = stabilityFrames;
  }

  addDetection(detection: EmotionDetection): EmotionDetection | null {
    if (!detection.faceDetected) {
      this.history = [];
      this.stableCount = 0;
      this.lastStableEmotion = null;
      return null;
    }

    this.history.push(detection);
    if (this.history.length > this.windowSize) {
      this.history.shift();
    }

    // Calculate majority vote
    const emotionCounts: Record<Emotion, number> = {
      happy: 0,
      sad: 0,
      angry: 0,
      surprised: 0,
      neutral: 0,
      fear: 0,
      disgust: 0,
    };

    this.history.forEach((d) => {
      emotionCounts[d.emotion]++;
    });

    const majorityEmotion = Object.entries(emotionCounts).reduce((a, b) =>
      a[1] > b[1] ? a : b
    )[0] as Emotion;

    const avgConfidence =
      this.history.reduce((sum, d) => sum + d.confidence, 0) / this.history.length;

    // Check stability
    if (majorityEmotion === this.lastStableEmotion) {
      this.stableCount++;
    } else {
      this.stableCount = 1;
      this.lastStableEmotion = majorityEmotion;
    }

    // Only return if stable and confident
    if (
      this.stableCount >= this.stabilityFrames &&
      avgConfidence >= this.confidenceThreshold
    ) {
      return {
        emotion: majorityEmotion,
        confidence: avgConfidence,
        timestamp: detection.timestamp,
        faceDetected: true,
        faceCount: detection.faceCount,
      };
    }

    return null;
  }

  reset(): void {
    this.history = [];
    this.stableCount = 0;
    this.lastStableEmotion = null;
  }
}

