'use client';

import { SessionEvent, Emotion } from '@/lib/types';
import { emotionAccents, emotionLabels } from '@/lib/theme';
import { useMemo } from 'react';

interface TimelineStripProps {
  events: SessionEvent[];
  emotionDistribution?: Record<Emotion, number>;
  onEventClick?: (event: SessionEvent) => void;
}

export default function TimelineStrip({ events, emotionDistribution, onEventClick }: TimelineStripProps) {
  const timelineData = useMemo(() => {
    if (events.length === 0) return [];
    
    // Sample events for display (max 100 points)
    const sampleRate = Math.max(1, Math.floor(events.length / 100));
    return events.filter((_, index) => index % sampleRate === 0);
  }, [events]);

  const calculateMoodVolatility = (events: SessionEvent[]): number => {
    if (events.length < 2) return 0;
    let changes = 0;
    for (let i = 1; i < events.length; i++) {
      if (events[i].emotion !== events[i - 1].emotion && events[i].faceDetected) {
        changes++;
      }
    }
    return (changes / events.length) * 100;
  };

  if (events.length === 0) {
    return (
      <div className="glass rounded-xl p-6 border border-border-color">
        <h3 className="text-sm font-semibold text-text-secondary mb-4 uppercase tracking-wide">
          Timeline Strip
        </h3>
        <div className="text-center py-12 text-text-muted">
          No data yet. Start detection to see your emotion timeline.
        </div>
      </div>
    );
  }

  const volatility = calculateMoodVolatility(events);
  const startTime = events[0]?.timestamp || Date.now();
  const endTime = events[events.length - 1]?.timestamp || Date.now();
  const duration = endTime - startTime;

  return (
    <div className="glass rounded-xl p-6 border border-border-color space-y-4">
      <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wide">
        Timeline Strip
      </h3>

      {/* Summary Pills */}
      <div className="flex flex-wrap gap-2">
        <div className="px-3 py-1 rounded-full glass text-xs">
          <span className="text-text-secondary">Duration:</span>{' '}
          <span className="font-semibold">{Math.round(duration / 1000)}s</span>
        </div>
        <div className="px-3 py-1 rounded-full glass text-xs">
          <span className="text-text-secondary">Volatility:</span>{' '}
          <span className="font-semibold">{Math.round(volatility)}%</span>
        </div>
        {emotionDistribution && (
          <div className="px-3 py-1 rounded-full glass text-xs">
            <span className="text-text-secondary">Emotions:</span>{' '}
            <span className="font-semibold">
              {Object.values(emotionDistribution).filter((c) => c > 0).length}
            </span>
          </div>
        )}
      </div>

      {/* Timeline Visualization */}
      <div className="relative h-24 bg-bg-secondary rounded-lg overflow-hidden">
        {timelineData.map((event, index) => {
          if (!event.faceDetected) return null;
          
          const position = ((event.timestamp - startTime) / duration) * 100;
          const height = event.confidence * 100;
          const color = emotionAccents[event.emotion] || emotionAccents.neutral;

          return (
            <div
              key={index}
              className="absolute bottom-0 transition-all hover:opacity-80 cursor-pointer"
              style={{
                left: `${position}%`,
                width: '2px',
                height: `${height}%`,
                backgroundColor: color,
              }}
              title={`${emotionLabels[event.emotion]} - ${Math.round(event.confidence * 100)}%`}
              onClick={() => onEventClick?.(event)}
            />
          );
        })}
      </div>

      {/* Distribution Spark Bars */}
      {emotionDistribution && (
        <div className="space-y-2">
          <div className="text-xs text-text-secondary uppercase tracking-wide">Distribution</div>
          <div className="space-y-1.5">
            {Object.entries(emotionDistribution)
              .filter(([_, count]) => count > 0)
              .sort(([_, a], [__, b]) => b - a)
              .map(([emotion, count]) => {
                const total = Object.values(emotionDistribution).reduce((a, b) => a + b, 0);
                const percentage = (count / total) * 100;
                const color = emotionAccents[emotion as Emotion] || emotionAccents.neutral;

                return (
                  <div key={emotion} className="flex items-center gap-2">
                    <div className="w-16 text-xs text-text-secondary capitalize truncate">
                      {emotion}
                    </div>
                    <div className="flex-1 bg-bg-secondary rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full transition-all"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: color,
                        }}
                      />
                    </div>
                    <div className="w-12 text-xs text-right text-text-secondary">
                      {Math.round(percentage)}%
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}

