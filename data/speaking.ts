// ============================================================================
// Mirror của: testDB/content_db.ts → speakingSchema (Mongoose / MongoDB)
// Đây là nguồn chuẩn cho cấu trúc dữ liệu khi chuyển sang backend.
//
// - vocabularyHint: tham chiếu tới Vocabulary.id (gợi ý từ vựng khi nói)
// - score (pronunciation, grammar, fluency, vocabulary) sẽ được backend/AI
//   trả về và lưu vào SpeakingProgress khi có backend.
// ============================================================================

import type { VocabularyLevel } from './vocabulary';

export type Speaking = {
  id: string;

  title: string;
  prompt: string;
  hint?: string;

  vocabularyHint: string[];

  level: VocabularyLevel;
};

export const speakingData: Speaking[] = [
  {
    id: 'speaking_001',
    title: 'Daily routine',
    prompt:
      'Talk about your morning routine in two or three sentences.',
    hint: 'I usually wake up at... Then I...',
    vocabularyHint: [],
    level: 'A1',
  },

  {
    id: 'speaking_002',
    title: 'Favorite place',
    prompt:
      'Describe a place you like and explain why you enjoy it.',
    hint: 'My favorite place is... I like it because...',
    vocabularyHint: [],
    level: 'A2',
  },

  {
    id: 'speaking_003',
    title: 'Weekend plan',
    prompt:
      'Say what you are going to do this weekend.',
    hint: 'This weekend, I am going to...',
    vocabularyHint: [],
    level: 'A2',
  },

  {
    id: 'speaking_004',
    title: 'Food opinion',
    prompt:
      'Talk about a food you like or dislike and give one reason.',
    hint: 'I like... because...',
    vocabularyHint: [],
    level: 'A1',
  },

  {
    id: 'speaking_005',
    title: 'Learning English',
    prompt:
      'Explain why you want to improve your English speaking.',
    hint: 'I want to improve my English because...',
    vocabularyHint: ['vocab_001'],
    level: 'B1',
  },
];