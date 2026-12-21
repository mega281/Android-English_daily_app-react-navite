import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from '@/context/auth-context';
import {
  getListeningAttempts,
  getSpeakingAttempts,
  submitListeningAttempt as submitListeningAttemptAPI,
  submitSpeakingAttempt as submitSpeakingAttemptAPI,
  type ListeningAttempt,
  type ListeningAttemptSummary,
  type SpeakingAttempt,
  type SpeakingAttemptSummary,
} from '@/services/practice-API';

type PracticeProgressContextType = {
  listeningAttempts: ListeningAttemptSummary[];
  speakingAttempts: SpeakingAttemptSummary[];
  progressError: string | null;
  reloadPracticeProgress: () => Promise<void>;
  saveListeningAttempt: (
    listeningId: string,
    results: { questionIndex: number; answer: string }[],
  ) => Promise<ListeningAttempt>;
  saveSpeakingAttempt: (
    speakingId: string,
    audioUri?: string,
    skipAI?: boolean,
  ) => Promise<SpeakingAttempt>;
};

const PracticeProgressContext = createContext<
  PracticeProgressContextType | undefined
>(undefined);

type PracticeProgressProviderProps = {
  children: ReactNode;
};

export function PracticeProgressProvider({
  children,
}: PracticeProgressProviderProps) {
  const { isAuthenticated } = useAuth();
  const [listeningAttempts, setListeningAttempts] = useState<
    ListeningAttemptSummary[]
  >([]);
  const [speakingAttempts, setSpeakingAttempts] = useState<SpeakingAttemptSummary[]>([]);
  const [progressError, setProgressError] = useState<string | null>(null);

  const reloadPracticeProgress = useCallback(async () => {
    if (!isAuthenticated) {
      setListeningAttempts([]);
      setSpeakingAttempts([]);
      setProgressError(null);
      return;
    }

    try {
      const [listening, speaking] = await Promise.all([
        getListeningAttempts(),
        getSpeakingAttempts(),
      ]);
      setListeningAttempts(listening);
      setSpeakingAttempts(speaking);
      setProgressError(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to load practice progress';
      setProgressError(message);
      throw error;
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void reloadPracticeProgress().catch((error: unknown) => {
      console.error('Unable to load practice progress:', error);
    });
  }, [reloadPracticeProgress]);

  const saveListeningAttempt = useCallback(async (
    listeningId: string,
    results: { questionIndex: number; answer: string }[],
  ) => {
    const attempt = await submitListeningAttemptAPI(listeningId, results);
    const summary: ListeningAttemptSummary = {
      id: attempt.id,
      listeningId: attempt.listeningId,
      title: attempt.title,
      score: attempt.score,
      totalQuestions: attempt.totalQuestions,
      accuracy: attempt.accuracy,
      createdAt: attempt.createdAt,
    };
    setListeningAttempts((previous) => [summary, ...previous]);
    setProgressError(null);
    return attempt;
  }, []);

  const saveSpeakingAttempt = useCallback(async (
    speakingId: string,
    audioUri?: string,
    skipAI = false,
  ) => {
    const attempt = await submitSpeakingAttemptAPI(speakingId, audioUri, skipAI);
    const summary: SpeakingAttemptSummary = {
      id: attempt.id,
      speakingId: attempt.speakingId,
      title: attempt.title,
      score: attempt.score,
      aiScored: attempt.aiScored,
      createdAt: attempt.createdAt,
    };
    setSpeakingAttempts((previous) => [summary, ...previous]);
    setProgressError(null);
    return attempt;
  }, []);

  const value = useMemo(
    () => ({
      listeningAttempts,
      speakingAttempts,
      progressError,
      reloadPracticeProgress,
      saveListeningAttempt,
      saveSpeakingAttempt,
    }),
    [
      listeningAttempts,
      speakingAttempts,
      progressError,
      reloadPracticeProgress,
      saveListeningAttempt,
      saveSpeakingAttempt,
    ],
  );

  return (
    <PracticeProgressContext.Provider value={value}>
      {children}
    </PracticeProgressContext.Provider>
  );
}

export function usePracticeProgress() {
  const context = useContext(PracticeProgressContext);

  if (!context) {
    throw new Error(
      'usePracticeProgress must be used inside PracticeProgressProvider',
    );
  }

  return context;
}