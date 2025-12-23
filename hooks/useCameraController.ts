'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

export interface CameraDevice {
  deviceId: string;
  label: string;
  facingMode?: 'user' | 'environment';
}

export interface CameraController {
  stream: MediaStream | null;
  devices: CameraDevice[];
  currentDeviceId: string | null;
  isMirrored: boolean;
  facingMode: 'user' | 'environment' | null;
  error: string | null;
  startCamera: (deviceId?: string, facingMode?: 'user' | 'environment') => Promise<void>;
  stopCamera: () => void;
  switchCamera: () => Promise<void>;
  toggleMirror: () => void;
  enumerateDevices: () => Promise<void>;
}

export function useCameraController(): CameraController {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [devices, setDevices] = useState<CameraDevice[]>([]);
  const [currentDeviceId, setCurrentDeviceId] = useState<string | null>(null);
  const [isMirrored, setIsMirrored] = useState(true); // Default true for front camera
  const [facingMode, setFacingMode] = useState<'user' | 'environment' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.stop();
      });
      streamRef.current = null;
      setStream(null);
    }
  }, []);

  const enumerateDevices = useCallback(async () => {
    try {
      const deviceList = await navigator.mediaDevices.enumerateDevices();
      const videoDevices: CameraDevice[] = deviceList
        .filter((device) => device.kind === 'videoinput')
        .map((device) => ({
          deviceId: device.deviceId,
          label: device.label || `Camera ${device.deviceId.slice(0, 8)}`,
        }));

      // Try to detect facing mode from label (heuristic)
      const devicesWithFacing = videoDevices.map((device) => {
        const label = device.label.toLowerCase();
        if (label.includes('front') || label.includes('user') || label.includes('facing')) {
          return { ...device, facingMode: 'user' as const };
        }
        if (label.includes('back') || label.includes('rear') || label.includes('environment')) {
          return { ...device, facingMode: 'environment' as const };
        }
        return device;
      });

      setDevices(devicesWithFacing);
    } catch (err) {
      console.error('Error enumerating devices:', err);
      setError('Failed to enumerate cameras');
    }
  }, []);

  const startCamera = useCallback(
    async (deviceId?: string, requestedFacingMode?: 'user' | 'environment') => {
      stopCamera();
      setError(null);

      try {
        let constraints: MediaStreamConstraints;

        if (deviceId) {
          // Use specific device
          constraints = {
            video: {
              deviceId: { exact: deviceId },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
          };
        } else if (requestedFacingMode) {
          // Use facing mode
          constraints = {
            video: {
              facingMode: requestedFacingMode,
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
          };
          setFacingMode(requestedFacingMode);
          setIsMirrored(requestedFacingMode === 'user'); // Mirror front camera by default
        } else {
          // Default: front camera
          constraints = {
            video: {
              facingMode: 'user',
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
          };
          setFacingMode('user');
          setIsMirrored(true);
        }

        const newStream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = newStream;
        setStream(newStream);

        // Update current device ID if we can determine it
        const track = newStream.getVideoTracks()[0];
        if (track) {
          const settings = track.getSettings();
          if (settings.deviceId) {
            setCurrentDeviceId(settings.deviceId);
          }
        }

        // Enumerate devices after getting permission
        await enumerateDevices();
      } catch (err: any) {
        console.error('Error starting camera:', err);
        setError(err.message || 'Failed to access camera');
        stopCamera();
      }
    },
    [stopCamera, enumerateDevices]
  );

  const switchCamera = useCallback(async () => {
    if (!facingMode) {
      // If we don't know facing mode, try to switch between devices
      if (devices.length < 2) {
        setError('Only one camera available');
        return;
      }

      const currentIndex = devices.findIndex((d) => d.deviceId === currentDeviceId);
      const nextIndex = (currentIndex + 1) % devices.length;
      await startCamera(devices[nextIndex].deviceId);
      return;
    }

    // Switch between front and back
    const newFacingMode = facingMode === 'user' ? 'environment' : 'user';
    await startCamera(undefined, newFacingMode);
  }, [facingMode, devices, currentDeviceId, startCamera]);

  const toggleMirror = useCallback(() => {
    setIsMirrored((prev) => !prev);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return {
    stream,
    devices,
    currentDeviceId,
    isMirrored,
    facingMode,
    error,
    startCamera,
    stopCamera,
    switchCamera,
    toggleMirror,
    enumerateDevices,
  };
}

