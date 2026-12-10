// ============================================================================
// Mirror của: testDB/content_db.ts → listeningSchema (Mongoose / MongoDB)
// Đây là nguồn chuẩn cho cấu trúc dữ liệu khi chuyển sang backend.
//
// - script: các câu sẽ được đọc bằng TTS (voiceId tham chiếu tới TTSVoice,
//   null = dùng voice mặc định của thiết bị).
// - questions: câu hỏi trắc nghiệm gắn với nội dung trên.
// ============================================================================

import type { VocabularyLevel } from './vocabulary';

export type ListeningScriptLine = {
  text: string;
  voiceId: string | null;
};

export type ListeningQuestion = {
  question: string;
  options: string[];
  answer: string;
};

export type Listening = {
  id: string;

  title: string;
  level: VocabularyLevel;

  audioUrl: string | null;

  script: ListeningScriptLine[];
  questions: ListeningQuestion[];
};

export const listeningData: Listening[] = [
  {
    id: 'listening_001',
    title: 'Sunday Routine',
    level: 'A1',
    audioUrl: null,
    script: [
      {
        text: 'I usually go swimming on Sunday.',
        voiceId: null,
      },
    ],
    questions: [
      {
        question: 'What does the speaker usually do on Sunday?',
        options: [
          'Go swimming',
          'Play football',
          'Read books',
          'Watch TV',
        ],
        answer: 'Go swimming',
      },
    ],
  },

  {
    id: 'listening_002',
    title: 'Morning Coffee',
    level: 'A1',
    audioUrl: null,
    script: [
      {
        text: 'I drink coffee every morning before I go to work.',
        voiceId: null,
      },
    ],
    questions: [
      {
        question: 'When does the speaker drink coffee?',
        options: [
          'Every morning',
          'Every afternoon',
          'Every evening',
          'At the weekend',
        ],
        answer: 'Every morning',
      },
    ],
  },

  {
    id: 'listening_003',
    title: 'My Favorite Place',
    level: 'A1',
    audioUrl: null,
    script: [
      {
        text: 'My favorite place to relax is the park near my house.',
        voiceId: null,
      },
    ],
    questions: [
      {
        question: 'Where does the speaker like to relax?',
        options: [
          'At home',
          'At school',
          'In the park',
          'At the gym',
        ],
        answer: 'In the park',
      },
    ],
  },

  {
    id: 'listening_004',
    title: 'Cooking and Podcasts',
    level: 'A2',
    audioUrl: null,
    script: [
      {
        text: 'I often listen to English podcasts when I am cooking.',
        voiceId: null,
      },
    ],
    questions: [
      {
        question: 'What does the speaker listen to while cooking?',
        options: [
          'English podcasts',
          'English songs',
          'The radio',
          'Audiobooks',
        ],
        answer: 'English podcasts',
      },
    ],
  },

  {
    id: 'listening_005',
    title: 'Study Routine',
    level: 'A2',
    audioUrl: null,
    script: [
      {
        text: 'She studies English for thirty minutes every evening.',
        voiceId: null,
      },
    ],
    questions: [
      {
        question: 'How long does she study English?',
        options: [
          'Ten minutes',
          'Twenty minutes',
          'Thirty minutes',
          'One hour',
        ],
        answer: 'Thirty minutes',
      },
    ],
  },
];