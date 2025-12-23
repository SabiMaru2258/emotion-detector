'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { PrivacyMode } from '@/lib/types';
import { CameraDevice } from '@/hooks/useCameraController';
import { getTheme, setTheme } from '@/lib/theme';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  privacyMode: PrivacyMode;
  onPrivacyModeChange: (mode: PrivacyMode) => void;
  lowPowerMode: boolean;
  onLowPowerModeChange: (enabled: boolean) => void;
  targetFPS: number;
  onTargetFPSChange: (fps: number) => void;
  cameraDevices: CameraDevice[];
  currentDeviceId: string | null;
  onDeviceSelect: (deviceId: string) => void;
  onFlipCamera: () => void;
  canFlipCamera: boolean;
  isMirrored: boolean;
  onToggleMirror: () => void;
}

export default function SettingsPanel({
  isOpen,
  onClose,
  privacyMode,
  onPrivacyModeChange,
  lowPowerMode,
  onLowPowerModeChange,
  targetFPS,
  onTargetFPSChange,
  cameraDevices,
  currentDeviceId,
  onDeviceSelect,
  onFlipCamera,
  canFlipCamera,
  isMirrored,
  onToggleMirror,
}: SettingsPanelProps) {
  const currentTheme = getTheme();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-40"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md glass border-l border-border-color z-50 overflow-y-auto"
          >
            <div className="p-6 space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Settings</h2>
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-bg-glass transition-colors"
                  aria-label="Close settings"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {/* Camera Settings */}
              <section>
                <h3 className="text-sm font-semibold text-text-secondary mb-3 uppercase tracking-wide">
                  Camera
                </h3>
                <div className="space-y-3">
                  {/* Camera Source */}
                  {cameraDevices.length > 0 && (
                    <div>
                      <label className="block text-sm mb-2">Camera Source</label>
                      <select
                        value={currentDeviceId || ''}
                        onChange={(e) => onDeviceSelect(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-bg-secondary border border-border-color text-text-primary"
                      >
                        {cameraDevices.map((device) => (
                          <option key={device.deviceId} value={device.deviceId}>
                            {device.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Flip Camera */}
                  {canFlipCamera && (
                    <button
                      onClick={onFlipCamera}
                      className="w-full px-4 py-2 rounded-lg glass hover:bg-bg-glass transition-colors text-left"
                    >
                      <div className="flex items-center justify-between">
                        <span>Switch Camera</span>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                          />
                        </svg>
                      </div>
                    </button>
                  )}

                  {/* Mirror Toggle */}
                  <label className="flex items-center justify-between p-3 rounded-lg glass cursor-pointer hover:bg-bg-glass transition-colors">
                    <span>Mirror (selfie view)</span>
                    <input
                      type="checkbox"
                      checked={isMirrored}
                      onChange={onToggleMirror}
                      className="w-5 h-5 rounded accent-accent-current"
                    />
                  </label>
                </div>
              </section>

              {/* Performance Settings */}
              <section>
                <h3 className="text-sm font-semibold text-text-secondary mb-3 uppercase tracking-wide">
                  Performance
                </h3>
                <div className="space-y-3">
                  {/* Target FPS */}
                  <div>
                    <label className="block text-sm mb-2">
                      Inference FPS: {targetFPS}
                    </label>
                    <input
                      type="range"
                      min="2"
                      max="15"
                      value={targetFPS}
                      onChange={(e) => onTargetFPSChange(Number(e.target.value))}
                      className="w-full accent-accent-current"
                    />
                    <div className="flex justify-between text-xs text-text-muted mt-1">
                      <span>2 (Low)</span>
                      <span>15 (High)</span>
                    </div>
                  </div>

                  {/* Low Power Mode */}
                  <label className="flex items-center justify-between p-3 rounded-lg glass cursor-pointer hover:bg-bg-glass transition-colors">
                    <span>Low Power Mode</span>
                    <input
                      type="checkbox"
                      checked={lowPowerMode}
                      onChange={(e) => onLowPowerModeChange(e.target.checked)}
                      className="w-5 h-5 rounded accent-accent-current"
                    />
                  </label>
                </div>
              </section>

              {/* Privacy Settings */}
              <section>
                <h3 className="text-sm font-semibold text-text-secondary mb-3 uppercase tracking-wide">
                  Privacy
                </h3>
                <div className="space-y-2">
                  {(['on-device', 'save-summaries', 'save-timeline'] as PrivacyMode[]).map((mode) => (
                    <label
                      key={mode}
                      className={`flex items-start p-3 rounded-lg border cursor-pointer transition-colors ${
                        privacyMode === mode
                          ? 'border-accent-current bg-accent-current/10'
                          : 'border-border-color glass hover:bg-bg-glass'
                      }`}
                    >
                      <input
                        type="radio"
                        name="privacy-mode"
                        value={mode}
                        checked={privacyMode === mode}
                        onChange={() => onPrivacyModeChange(mode)}
                        className="mt-1 mr-3 accent-accent-current"
                      />
                      <div className="flex-1">
                        <div className="font-semibold capitalize">
                          {mode === 'on-device' && 'On-Device Only'}
                          {mode === 'save-summaries' && 'Save Summaries'}
                          {mode === 'save-timeline' && 'Save Timeline'}
                        </div>
                        <div className="text-xs text-text-muted mt-1">
                          {mode === 'on-device' && 'No data stored on servers'}
                          {mode === 'save-summaries' && 'Only session summaries saved'}
                          {mode === 'save-timeline' && 'Session summaries and event timelines saved'}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </section>

              {/* Theme Settings */}
              <section>
                <h3 className="text-sm font-semibold text-text-secondary mb-3 uppercase tracking-wide">
                  Appearance
                </h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => setTheme('dark')}
                    className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
                      currentTheme === 'dark'
                        ? 'bg-accent-current text-white'
                        : 'glass hover:bg-bg-glass'
                    }`}
                  >
                    Dark
                  </button>
                  <button
                    onClick={() => setTheme('light')}
                    className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
                      currentTheme === 'light'
                        ? 'bg-accent-current text-white'
                        : 'glass hover:bg-bg-glass'
                    }`}
                  >
                    Light
                  </button>
                </div>
              </section>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

