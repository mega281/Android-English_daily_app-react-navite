import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

// ============================================================================
// Mirror của: testDB/user_db.ts → ListeningProgress
// Mỗi lần luyện xong một bài Listening tạo một attempt:
// { userId, listeningId, score, results: [{ questionIndex, answer, isCorrect }] }
// - answer: TEXT của option người dùng chọn (String trong schema —
//   không phụ thuộc thứ tự options)
// - score: số câu đúng (results.filter(isCorrect).length)
// ============================================================================

export type ListeningAttemptResult = {
  questionIndex: number;
  answer: string;
  isCorrect: boolean;
};

export type ListeningAttempt = {
  id: string;
  listeningId: string;
  score: number;
  results: ListeningAttemptResult[];
  createdAt: string;
};

type SaveListeningAttemptInput = {
  listeningId: string;
  results: ListeningAttemptResult[];
};

type PracticeProgressContextType = {
  listeningAttempts: ListeningAttempt[];
  saveListeningAttempt: (input: SaveListeningAttemptInput) => void;
  resetListeningProgress: () => void;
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
  const [listeningAttempts, setListeningAttempts] = useState<
    ListeningAttempt[]
  >([]);

  const saveListeningAttempt = useCallback(
    ({ listeningId, results }: SaveListeningAttemptInput) => {
      if (results.length === 0) {
        return;
      }

      const score = results.filter(
        (result) => result.isCorrect,
      ).length;

      setListeningAttempts((prev) => [
        ...prev,
        {
          id: `${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 8)}`,
          listeningId,
          score,
          results,
          createdAt: new Date().toISOString(),
        },
      ]);
    },
    [],
  );

  const resetListeningProgress = useCallback(() => {
    setListeningAttempts([]);
  }, []);

  const value = useMemo(
    () => ({
      listeningAttempts,
      saveListeningAttempt,
      resetListeningProgress,
    }),
    [
      listeningAttempts,
      saveListeningAttempt,
      resetListeningProgress,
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