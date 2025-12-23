import { Emotion, SessionEvent, SessionSummary } from './types';

export class SessionTracker {
  private events: SessionEvent[] = [];
  private sessionId: string;
  private startedAt: number;

  constructor() {
    this.sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.startedAt = Date.now();
  }

  addEvent(event: SessionEvent): void {
    this.events.push(event);
  }

  getSummary(): SessionSummary {
    const endedAt = Date.now();
    const duration = endedAt - this.startedAt;

    if (this.events.length === 0) {
      return {
        sessionId: this.sessionId,
        startedAt: this.startedAt,
        endedAt,
        duration,
        totalEvents: 0,
        mostFrequentEmotion: 'neutral',
        averageConfidence: 0,
        emotionDistribution: {
          happy: 0,
          sad: 0,
          angry: 0,
          surprised: 0,
          neutral: 0,
          fear: 0,
          disgust: 0,
        },
        emotionPercentages: {
          happy: 0,
          sad: 0,
          angry: 0,
          surprised: 0,
          neutral: 0,
          fear: 0,
          disgust: 0,
        },
        peaks: [],
        events: [],
      };
    }

    // Calculate emotion distribution
    const emotionCounts: Record<Emotion, number> = {
      happy: 0,
      sad: 0,
      angry: 0,
      surprised: 0,
      neutral: 0,
      fear: 0,
      disgust: 0,
    };

    let totalConfidence = 0;

    this.events.forEach((event) => {
      if (event.faceDetected) {
        emotionCounts[event.emotion]++;
        totalConfidence += event.confidence;
      }
    });

    const totalDetections = this.events.filter((e) => e.faceDetected).length;
    const averageConfidence =
      totalDetections > 0 ? totalConfidence / totalDetections : 0;

    // Find most frequent emotion
    const mostFrequentEmotion = Object.entries(emotionCounts).reduce((a, b) =>
      a[1] > b[1] ? a : b
    )[0] as Emotion;

    // Calculate percentages
    const emotionPercentages: Record<Emotion, number> = {
      happy: 0,
      sad: 0,
      angry: 0,
      surprised: 0,
      neutral: 0,
      fear: 0,
      disgust: 0,
    };

    Object.keys(emotionCounts).forEach((emotion) => {
      emotionPercentages[emotion as Emotion] =
        totalDetections > 0
          ? (emotionCounts[emotion as Emotion] / totalDetections) * 100
          : 0;
    });

    // Find peaks (sudden emotion changes)
    const peaks: Array<{ timestamp: number; emotion: Emotion; confidence: number }> = [];
    for (let i = 1; i < this.events.length; i++) {
      const prev = this.events[i - 1];
      const curr = this.events[i];
      if (
        prev.faceDetected &&
        curr.faceDetected &&
        prev.emotion !== curr.emotion &&
        curr.confidence > 0.7
      ) {
        peaks.push({
          timestamp: curr.timestamp,
          emotion: curr.emotion,
          confidence: curr.confidence,
        });
      }
    }

    return {
      sessionId: this.sessionId,
      startedAt: this.startedAt,
      endedAt,
      duration,
      totalEvents: this.events.length,
      mostFrequentEmotion,
      averageConfidence,
      emotionDistribution: emotionCounts,
      emotionPercentages,
      peaks,
      events: this.events,
    };
  }

  exportJSON(): string {
    return JSON.stringify(this.getSummary(), null, 2);
  }

  exportCSV(): string {
    const summary = this.getSummary();
    const headers = ['Timestamp', 'Emotion', 'Confidence', 'Face Detected'];
    const rows = summary.events.map((event) => [
      new Date(event.timestamp).toISOString(),
      event.emotion,
      event.confidence.toFixed(2),
      event.faceDetected ? 'Yes' : 'No',
    ]);

    return [headers, ...rows].map((row) => row.join(',')).join('\n');
  }

  reset(): void {
    this.events = [];
    this.sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.startedAt = Date.now();
  }
}

