'use client';

import { useEffect, useState } from 'react';
import { SessionSummary } from '@/lib/types';
import TimelineChart from '@/components/TimelineChart';
import { format } from 'date-fns';

export default function InsightsPage() {
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [selectedSession, setSelectedSession] = useState<SessionSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/sessions');
      if (response.ok) {
        const data = await response.json();
        const summaries = data.map((s: any) => JSON.parse(s.summaryJson));
        setSessions(summaries);
        if (summaries.length > 0) {
          setSelectedSession(summaries[0]);
        }
      }
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateMoodVolatility = (events: SessionSummary['events']): number => {
    if (events.length < 2) return 0;
    let changes = 0;
    for (let i = 1; i < events.length; i++) {
      if (events[i].emotion !== events[i - 1].emotion && events[i].faceDetected) {
        changes++;
      }
    }
    return (changes / events.length) * 100;
  };

  const filteredSessions = sessions.filter((session) => {
    if (!dateRange.start && !dateRange.end) return true;
    const sessionDate = new Date(session.startedAt);
    if (dateRange.start && sessionDate < new Date(dateRange.start)) return false;
    if (dateRange.end && sessionDate > new Date(dateRange.end)) return false;
    return true;
  });

  const overallStats = filteredSessions.reduce(
    (acc, session) => {
      acc.totalDuration += session.duration;
      acc.totalEvents += session.totalEvents;
      acc.sessions++;
      return acc;
    },
    { totalDuration: 0, totalEvents: 0, sessions: 0 }
  );

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center text-gray-500">Loading insights...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Emotion Insights</h1>
        <p className="text-gray-600">
          Analyze your emotion patterns over time and compare sessions.
        </p>
      </div>

      {/* Date Range Filter */}
      <div className="bg-white rounded-lg shadow-lg p-4 mb-6 border-2 border-gray-200">
        <div className="flex gap-4 items-end">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          <button
            onClick={() => setDateRange({ start: '', end: '' })}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-md text-sm"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-gray-200">
          <h3 className="text-sm font-semibold text-gray-600 mb-2">Total Sessions</h3>
          <p className="text-3xl font-bold text-gray-900">{overallStats.sessions}</p>
        </div>
        <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-gray-200">
          <h3 className="text-sm font-semibold text-gray-600 mb-2">Total Duration</h3>
          <p className="text-3xl font-bold text-gray-900">
            {Math.round(overallStats.totalDuration / 1000 / 60)} min
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-gray-200">
          <h3 className="text-sm font-semibold text-gray-600 mb-2">Total Events</h3>
          <p className="text-3xl font-bold text-gray-900">{overallStats.totalEvents}</p>
        </div>
      </div>

      {/* Session List */}
      {filteredSessions.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-gray-200">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">Sessions</h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {filteredSessions.map((session, index) => (
                  <button
                    key={session.sessionId}
                    onClick={() => setSelectedSession(session)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      selectedSession?.sessionId === session.sessionId
                        ? 'bg-blue-50 border-blue-500'
                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <div className="font-semibold text-sm text-gray-900">
                      Session {index + 1}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {format(new Date(session.startedAt), 'MMM d, yyyy HH:mm')}
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      {Math.round(session.duration / 1000)}s • {session.totalEvents} events
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            {selectedSession && (
              <div className="space-y-6">
                {/* Session Details */}
                <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-700 mb-4">
                    Session Details
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-xs text-gray-600">Most Frequent</p>
                      <p className="text-lg font-semibold capitalize">
                        {selectedSession.mostFrequentEmotion}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">Avg Confidence</p>
                      <p className="text-lg font-semibold">
                        {Math.round(selectedSession.averageConfidence * 100)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">Mood Volatility</p>
                      <p className="text-lg font-semibold">
                        {Math.round(calculateMoodVolatility(selectedSession.events))}%
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">Peaks</p>
                      <p className="text-lg font-semibold">{selectedSession.peaks.length}</p>
                    </div>
                  </div>
                </div>

                {/* Charts */}
                <TimelineChart
                  events={selectedSession.events}
                  emotionDistribution={selectedSession.emotionDistribution}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {filteredSessions.length === 0 && (
        <div className="bg-white rounded-lg shadow-lg p-12 border-2 border-gray-200 text-center">
          <p className="text-gray-500">
            No sessions found. Start detecting emotions to see insights here.
          </p>
        </div>
      )}
    </div>
  );
}

