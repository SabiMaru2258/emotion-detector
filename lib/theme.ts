import { Emotion } from './types';

export const emotionAccents: Record<Emotion, string> = {
  happy: 'var(--accent-happy)',
  sad: 'var(--accent-sad)',
  angry: 'var(--accent-angry)',
  surprised: 'var(--accent-surprised)',
  neutral: 'var(--accent-neutral)',
  fear: 'var(--accent-fear)',
  disgust: 'var(--accent-disgust)',
};

export const emotionGradients: Record<Emotion, string> = {
  happy: 'emotion-gradient-happy',
  sad: 'emotion-gradient-sad',
  angry: 'emotion-gradient-angry',
  surprised: 'emotion-gradient-surprised',
  neutral: 'emotion-gradient-neutral',
  fear: 'emotion-gradient-fear',
  disgust: 'emotion-gradient-disgust',
};

export const emotionLabels: Record<Emotion, string> = {
  happy: '😊 Happy',
  sad: '😢 Sad',
  angry: '😠 Angry',
  surprised: '😲 Surprised',
  neutral: '😐 Neutral',
  fear: '😨 Fear',
  disgust: '🤢 Disgust',
};

export function setEmotionAccent(emotion: Emotion) {
  if (typeof document !== 'undefined') {
    document.documentElement.style.setProperty('--accent-current', emotionAccents[emotion]);
  }
}

export function getTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'dark';
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

export function setTheme(theme: 'light' | 'dark') {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }
}

export function initTheme() {
  if (typeof window === 'undefined') return;
  const saved = localStorage.getItem('theme');
  if (saved === 'light' || saved === 'dark') {
    setTheme(saved);
  }
}

