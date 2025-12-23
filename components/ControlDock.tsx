'use client';

import { useState } from 'react';
import { SessionSummary } from '@/lib/types';

interface ControlDockProps {
  isActive: boolean;
  onStart: () => void;
  onStop: () => void;
  onExportJSON: () => void;
  onExportCSV: () => void;
  onFlipCamera: () => void;
  onToggleMirror: () => void;
  isMirrored: boolean;
  canFlipCamera: boolean;
  sessionSummary?: SessionSummary;
}

export default function ControlDock({
  isActive,
  onStart,
  onStop,
  onExportJSON,
  onExportCSV,
  onFlipCamera,
  onToggleMirror,
  isMirrored,
  canFlipCamera,
  sessionSummary,
}: ControlDockProps) {
  const [showExportMenu, setShowExportMenu] = useState(false);

  return (
    <div className="glass rounded-xl p-4 border border-border-color">
      <div className="flex flex-wrap items-center gap-2">
        {/* Start/Stop Button */}
        {!isActive ? (
          <button
            onClick={onStart}
            className="flex-1 min-w-[120px] px-6 py-3 rounded-lg font-semibold transition-all hover:scale-105 active:scale-95 emotion-gradient-happy text-white shadow-lg"
          >
            ▶ Start Detection
          </button>
        ) : (
          <button
            onClick={onStop}
            className="flex-1 min-w-[120px] px-6 py-3 rounded-lg font-semibold transition-all hover:scale-105 active:scale-95 bg-status-error text-white shadow-lg"
          >
            ⏹ Stop
          </button>
        )}

        {/* Flip Camera (Mobile) */}
        {canFlipCamera && (
          <button
            onClick={onFlipCamera}
            className="px-4 py-3 rounded-lg glass hover:bg-bg-glass transition-colors"
            aria-label="Switch camera"
            title="Switch camera"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </button>
        )}

        {/* Mirror Toggle */}
        <button
          onClick={onToggleMirror}
          className={`px-4 py-3 rounded-lg transition-colors ${
            isMirrored ? 'bg-accent-current/20 border border-accent-current' : 'glass hover:bg-bg-glass'
          }`}
          aria-label="Toggle mirror"
          title="Mirror (selfie view)"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        </button>

        {/* Export Menu */}
        {sessionSummary && sessionSummary.totalEvents > 0 && (
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="px-4 py-3 rounded-lg glass hover:bg-bg-glass transition-colors"
              aria-label="Export data"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
            </button>

            {showExportMenu && (
              <div className="absolute bottom-full right-0 mb-2 glass rounded-lg border border-border-color shadow-lg min-w-[150px] overflow-hidden">
                <button
                  onClick={() => {
                    onExportJSON();
                    setShowExportMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-bg-glass transition-colors text-sm"
                >
                  📄 Export JSON
                </button>
                <button
                  onClick={() => {
                    onExportCSV();
                    setShowExportMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-bg-glass transition-colors text-sm"
                >
                  📊 Export CSV
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Session Summary Pills */}
      {sessionSummary && sessionSummary.totalEvents > 0 && (
        <div className="mt-3 pt-3 border-t border-border-color flex flex-wrap gap-2">
          <div className="px-3 py-1 rounded-full glass text-xs">
            <span className="text-text-secondary">Duration:</span>{' '}
            <span className="font-semibold">{Math.round(sessionSummary.duration / 1000)}s</span>
          </div>
          <div className="px-3 py-1 rounded-full glass text-xs">
            <span className="text-text-secondary">Events:</span>{' '}
            <span className="font-semibold">{sessionSummary.totalEvents}</span>
          </div>
          <div className="px-3 py-1 rounded-full glass text-xs">
            <span className="text-text-secondary">Most:</span>{' '}
            <span className="font-semibold capitalize">{sessionSummary.mostFrequentEmotion}</span>
          </div>
        </div>
      )}
    </div>
  );
}

