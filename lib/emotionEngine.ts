import * as faceapi from 'face-api.js';
import { Emotion, EmotionDetection, FaceQuality } from './types';

const EMOTION_MAP: Record<string, Emotion> = {
  happy: 'happy',
  sad: 'sad',
  angry: 'angry',
  surprised: 'surprised',
  neutral: 'neutral',
  fear: 'fear',
  disgust: 'disgust',
};

export class EmotionEngine {
  private modelsLoaded: boolean = false;
  private loadingProgress: number = 0;
  private modelsPath: string = '/models';
  private useCDN: boolean = false;

  async loadModels(): Promise<void> {
    if (this.modelsLoaded) return;

    try {
      this.loadingProgress = 0;
      
      // First, verify models are accessible
      try {
        const response = await fetch('/api/check-models');
        const data = await response.json();
        if (!data.allModelsExist) {
          const missing = Object.entries(data.models)
            .filter(([_, info]: [string, any]) => !info.exists || info.size === 0)
            .map(([name]) => name);
          throw new Error(`Missing or empty model files: ${missing.join(', ')}`);
        }
        console.log('✓ All model files verified');
      } catch (checkError) {
        console.warn('Could not verify models via API:', checkError);
        // Continue anyway, might be server-side check failing
      }
      
      const modelsBasePath = this.useCDN 
        ? 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model'
        : this.modelsPath;
      
      console.log('Loading models from:', modelsBasePath);
      
      // Load models sequentially with progress tracking and timeout
      const loadWithTimeout = async (loadFn: () => Promise<void>, timeoutMs: number = 30000) => {
        return Promise.race([
          loadFn(),
          new Promise<void>((_, reject) => 
            setTimeout(() => reject(new Error('Model loading timeout')), timeoutMs)
          ),
        ]);
      };

      this.loadingProgress = 10;
      console.log('Loading tinyFaceDetector...');
      await loadWithTimeout(() => faceapi.nets.tinyFaceDetector.loadFromUri(modelsBasePath));
      this.loadingProgress = 30;
      console.log('✓ tinyFaceDetector loaded');
      
      console.log('Loading faceLandmark68Net...');
      await loadWithTimeout(() => faceapi.nets.faceLandmark68Net.loadFromUri(modelsBasePath));
      this.loadingProgress = 50;
      console.log('✓ faceLandmark68Net loaded');
      
      console.log('Loading faceRecognitionNet...');
      await loadWithTimeout(() => faceapi.nets.faceRecognitionNet.loadFromUri(modelsBasePath));
      this.loadingProgress = 75;
      console.log('✓ faceRecognitionNet loaded');
      
      console.log('Loading faceExpressionNet...');
      await loadWithTimeout(() => faceapi.nets.faceExpressionNet.loadFromUri(modelsBasePath));
      this.loadingProgress = 100;
      console.log('✓ faceExpressionNet loaded');

      this.modelsLoaded = true;
      console.log('✓ All models loaded successfully!');
    } catch (error) {
      console.error('Error loading models from local path:', error);
      console.error('Models path:', this.modelsPath);
      
      // If local loading failed and we haven't tried CDN yet, try CDN
      if (!this.useCDN) {
        console.log('Local models failed, trying CDN fallback...');
        this.useCDN = true;
        try {
          await this.loadModels();
          return; // Successfully loaded from CDN
        } catch (cdnError) {
          console.error('CDN loading also failed:', cdnError);
        }
      }
      
      // Provide helpful error message
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      if (errorMessage.includes('404') || errorMessage.includes('Failed to fetch')) {
        throw new Error(
          `Models not found. Tried:\n` +
          `- Local: ${this.modelsPath}\n` +
          `- CDN: https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model\n\n` +
          `Please check:\n` +
          `1. Models are downloaded to public/models/\n` +
          `2. Run: npm run download-models\n` +
          `3. Browser Network tab for 404 errors\n` +
          `4. Browser console for CORS errors`
        );
      }
      
      throw new Error(`Failed to load emotion detection models: ${errorMessage}`);
    }
  }

  getLoadingProgress(): number {
    return this.loadingProgress;
  }

  isModelsLoaded(): boolean {
    return this.modelsLoaded;
  }

  async detectEmotion(
    videoElement: HTMLVideoElement,
    canvas?: HTMLCanvasElement
  ): Promise<EmotionDetection | null> {
    if (!this.modelsLoaded) {
      throw new Error('Models not loaded');
    }

    try {
      const detections = await faceapi
        .detectAllFaces(videoElement, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceExpressions();

      if (detections.length === 0) {
        return {
          emotion: 'neutral',
          confidence: 0,
          timestamp: Date.now(),
          faceDetected: false,
          faceCount: 0,
        };
      }

      // Use the largest face (first one after sorting by detection score)
      const largestFace = detections.sort(
        (a, b) => (b.detection.score || 0) - (a.detection.score || 0)
      )[0];

      const expressions = largestFace.expressions;
      const emotionScores = Object.entries(expressions).map(([emotion, score]) => ({
        emotion: this.mapEmotion(emotion),
        score: score as number,
      }));

      const topEmotion = emotionScores.reduce((a, b) => (a.score > b.score ? a : b));

      // Draw on canvas if provided
      if (canvas) {
        const displaySize = {
          width: videoElement.videoWidth,
          height: videoElement.videoHeight,
        };
        faceapi.matchDimensions(canvas, displaySize);

        const resizedDetections = faceapi.resizeResults(detections, displaySize);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          faceapi.draw.drawDetections(canvas, resizedDetections);
          faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);
          faceapi.draw.drawFaceExpressions(canvas, resizedDetections);
        }
      }

      return {
        emotion: topEmotion.emotion,
        confidence: topEmotion.score,
        timestamp: Date.now(),
        faceDetected: true,
        faceCount: detections.length,
      };
    } catch (error) {
      console.error('Error detecting emotion:', error);
      return null;
    }
  }

  assessFaceQuality(
    videoElement: HTMLVideoElement,
    detection: EmotionDetection
  ): FaceQuality {
    if (!detection.faceDetected) {
      return {
        tooSmall: false,
        tooDark: false,
        tooBlurry: false,
        score: 0,
      };
    }

    const canvas = document.createElement('canvas');
    canvas.width = videoElement.videoWidth;
    canvas.height = videoElement.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return {
        tooSmall: false,
        tooDark: false,
        tooBlurry: false,
        score: 0.5,
      };
    }

    ctx.drawImage(videoElement, 0, 0);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    // Calculate brightness (average luminance)
    let totalLuminance = 0;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
      totalLuminance += luminance;
    }
    const avgLuminance = totalLuminance / (data.length / 4);

    // Heuristic: face too small if confidence is low and video is large
    const tooSmall = detection.confidence < 0.5 && canvas.width > 640;

    // Heuristic: too dark if average luminance < 50
    const tooDark = avgLuminance < 50;

    // Heuristic: too blurry if confidence is low but not too small
    const tooBlurry = detection.confidence < 0.6 && !tooSmall;

    // Calculate quality score (0-1)
    let score = detection.confidence;
    if (tooDark) score *= 0.7;
    if (tooBlurry) score *= 0.8;
    if (tooSmall) score *= 0.6;

    return {
      tooSmall,
      tooDark,
      tooBlurry,
      score: Math.max(0, Math.min(1, score)),
    };
  }

  private mapEmotion(emotion: string): Emotion {
    const normalized = emotion.toLowerCase();
    return EMOTION_MAP[normalized] || 'neutral';
  }
}

