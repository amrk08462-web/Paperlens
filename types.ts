export interface Language {
  code: string;
  name: string;
}

export interface TranslationHistoryItem {
  id: string;
  fileName: string;
  originalLanguage: string;
  targetLanguage: string;
  timestamp: number;
  status: 'completed' | 'failed' | 'processing';
  resultText?: string;
  fileType: string;
}

export type Tab = 'translate' | 'summarize' | 'settings';

export type SummaryMode = 'full' | 'key_points' | 'qa' | 'scientific';

export const SUPPORTED_LANGUAGES: Language[] = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ja', name: 'Japanese' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ko', name: 'Korean' },
  { code: 'ru', name: 'Russian' },
  { code: 'ar', name: 'Arabic' },
  { code: 'hi', name: 'Hindi' },
];