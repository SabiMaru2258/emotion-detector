'use client';

import { useEffect, useState } from 'react';
import * as faceapi from 'face-api.js';

export default function TestModelsPage() {
  const [status, setStatus] = useState<string>('Testing...');
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    setLogs((prev) => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
    setStatus(message);
  };

  useEffect(() => {
    const testModels = async () => {
      try {
        addLog('Starting model test...');
        
        // Test 1: Check if models directory is accessible
        addLog('Testing /models/ path...');
        try {
          const testResponse = await fetch('/models/tiny_face_detector_model-weights_manifest.json');
          if (testResponse.ok) {
            addLog('✓ /models/ path is accessible');
          } else {
            addLog(`✗ /models/ path returned ${testResponse.status}`);
          }
        } catch (e) {
          addLog(`✗ /models/ path test failed: ${e}`);
        }

        // Test 2: Try loading from local
        addLog('Attempting to load models from /models...');
        const timeout = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Timeout after 30 seconds')), 30000)
        );

        const loadPromise = Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
          faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
          faceapi.nets.faceRecognitionNet.loadFromUri('/models'),
          faceapi.nets.faceExpressionNet.loadFromUri('/models'),
        ]);

        await Promise.race([loadPromise, timeout]);
        addLog('✓ Models loaded successfully from /models!');
        
      } catch (error) {
        addLog(`✗ Error: ${error instanceof Error ? error.message : String(error)}`);
        
        // Try CDN
        addLog('Trying CDN fallback...');
        try {
          const cdnPath = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model';
          await Promise.all([
            faceapi.nets.tinyFaceDetector.loadFromUri(cdnPath),
            faceapi.nets.faceLandmark68Net.loadFromUri(cdnPath),
            faceapi.nets.faceRecognitionNet.loadFromUri(cdnPath),
            faceapi.nets.faceExpressionNet.loadFromUri(cdnPath),
          ]);
          addLog('✓ Models loaded successfully from CDN!');
        } catch (cdnError) {
          addLog(`✗ CDN also failed: ${cdnError instanceof Error ? cdnError.message : String(cdnError)}`);
        }
      }
    };

    testModels();
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-4">Model Loading Test</h1>
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-2">Status: {status}</h2>
        <div className="bg-gray-100 rounded p-4 font-mono text-sm max-h-96 overflow-y-auto">
          {logs.map((log, i) => (
            <div key={i} className={log.startsWith('✓') ? 'text-green-600' : log.startsWith('✗') ? 'text-red-600' : ''}>
              {log}
            </div>
          ))}
        </div>
        <div className="mt-4 text-sm text-gray-600">
          <p>Check browser console (F12) for detailed errors.</p>
          <p>Check Network tab to see which files are failing to load.</p>
        </div>
      </div>
    </div>
  );
}

