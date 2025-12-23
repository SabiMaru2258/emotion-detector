'use client';

import { useState } from 'react';
import { SessionSummary } from '@/lib/types';

interface SessionControlsProps {
  isActive: boolean;
  onStart: () => void;
  onStop: () => void;
  onExportJSON: () => void;
  onExportCSV: () => void;
  onSaveSummary?: (summary: SessionSummary) => Promise<void>;
  sessionSummary?: SessionSummary;
  isSaving?: boolean;
}

export default function SessionControls({
  isActive,
  onStart,
  onStop,
  onExportJSON,
  onExportCSV,
  onSaveSummary,
  sessionSummary,
  isSaving = false,
}: SessionControlsProps) {
  const [showExportMenu, setShowExportMenu] = useState(false);

  const formatDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    }
    if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    }
    return `${seconds}s`;
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-gray-200">
      <h3 className="text-lg font-semibold text-gray-700 mb-4">Session Controls</h3>
      
      <div className="space-y-4">
        <div className="flex gap-3">
          {!isActive ? (
            <button
              onClick={onStart}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
            >
              ▶ Start Detection
            </button>
          ) : (
            <button
              onClick={onStop}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
            >
              ⏹ Stop Detection
            </button>
          )}
        </div>

        {sessionSummary && sessionSummary.totalEvents > 0 && (
          <div className="bg-gray-50 rounded-lg p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Duration:</span>
              <span className="font-semibold">{formatDuration(sessionSummary.duration)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Total Events:</span>
              <span className="font-semibold">{sessionSummary.totalEvents}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Most Frequent:</span>
              <span className="font-semibold capitalize">{sessionSummary.mostFrequentEmotion}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Avg Confidence:</span>
              <span className="font-semibold">
                {Math.round(sessionSummary.averageConfidence * 100)}%
              </span>
            </div>
          </div>
        )}

        <div className="relative">
          <button
            onClick={() => setShowExportMenu(!showExportMenu)}
            disabled={!sessionSummary || sessionSummary.totalEvents === 0}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
          >
            📥 Export Data
          </button>
          
          {showExportMenu && sessionSummary && sessionSummary.totalEvents > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
              <button
                onClick={() => {
                  onExportJSON();
                  setShowExportMenu(false);
                }}
                className="w-full text-left px-4 py-3 hover:bg-gray-50 rounded-t-lg transition-colors"
              >
                📄 Export as JSON
              </button>
              <button
                onClick={() => {
                  onExportCSV();
                  setShowExportMenu(false);
                }}
                className="w-full text-left px-4 py-3 hover:bg-gray-50 rounded-b-lg transition-colors"
              >
                📊 Export as CSV
              </button>
            </div>
          )}
        </div>

        {onSaveSummary && sessionSummary && sessionSummary.totalEvents > 0 && (
          <button
            onClick={() => onSaveSummary(sessionSummary)}
            disabled={isSaving}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
          >
            {isSaving ? '💾 Saving...' : '💾 Save Summary to Server'}
          </button>
        )}
      </div>
    </div>
  );
}

