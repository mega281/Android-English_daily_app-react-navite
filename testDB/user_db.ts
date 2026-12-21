import type { User } from '../data/user';

export type UserRecord = User & {
  role: 'admin' | 'manager' | 'user';
};

export type LearnedProgressRecord = {
  userId: string;
  contentId: string;
  learnedAt: string;
};

export type ListeningAttemptRecord = {
  id: string;
  userId: string;
  listeningId: string;
  score: number;
  results: {
    questionIndex: number;
    answer: string;
    isCorrect: boolean;
  }[];
  createdAt: string;
};

export type SpeakingAttemptRecord = {
  id: string;
  userId: string;
  speakingId: string;
  score: {
    average: number;
    pronunciation: number;
    grammar: number;
    fluency: number;
    vocabulary: number;
  };
  createdAt: string;
};
