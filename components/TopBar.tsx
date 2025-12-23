'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { PrivacyMode } from '@/lib/types';

interface TopBarProps {
  privacyMode: PrivacyMode;
  isActive: boolean;
  onSettingsOpen: () => void;
}

export default function TopBar({ privacyMode, isActive, onSettingsOpen }: TopBarProps) {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const getStatusLabel = () => {
    if (!isOnline) return 'OFFLINE';
    if (privacyMode === 'on-device') return 'ON-DEVICE';
    if (privacyMode === 'save-summaries') return 'SAVING ENABLED';
    return 'TIMELINE SAVING';
  };

  const getStatusColor = () => {
    if (!isOnline) return 'bg-status-offline';
    if (privacyMode === 'on-device') return 'bg-status-online';
    return 'bg-status-warning';
  };

  return (
    <nav className="sticky top-0 z-50 glass border-b border-border-color">
      <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 group" aria-label="Home">
            <div className="w-8 h-8 rounded-lg emotion-gradient-happy flex items-center justify-center text-xl transition-transform group-hover:scale-110">
              😊
            </div>
            <span className="font-bold text-lg hidden sm:block">Emotion Studio</span>
          </Link>

          {/* Status Chip */}
          <div className="flex items-center gap-3">
            <motion.div
              key={getStatusLabel()}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor()} text-white`}
            >
              {getStatusLabel()}
            </motion.div>

            {/* Settings Button */}
            <button
              onClick={onSettingsOpen}
              className="p-2 rounded-lg hover:bg-bg-glass transition-colors"
              aria-label="Open settings"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

