import {
  createContext,
  useEffect,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

// import { sentenceData } from '@/data/sentence';
import { useSentence } from './sentence-context';
import { useAuth } from '@/context/auth-context';
import { API_SENTENCE_PROGRESS } from '@/services/progress/sentence-progress.API';

// ============================================================================
// Sentence progress — frontend-only, in-memory (KHÔNG persistence).
//
// Mirror của SentenceProgress sẽ triển khai ở backend:
//   SentenceProgress { userId, isLearned: [sentenceId] }
// → context lưu learnedSentenceIds: string[] trong phiên hiện tại.
// Khi có backend: thay internals bên dưới bằng API call, giữ nguyên
// interface useSentenceProgress() để UI không phải đổi.
// Không thêm progress/isLearned vào Sentence content (data ownership).
// ============================================================================

type SentenceProgressContextType = {
  learnedSentenceIds: string[];
  learnedCount: number;
  isLearned: (id: string) => boolean;
  markAsLearned: (id: string) => void;
};

const SentenceProgressContext = createContext<
  SentenceProgressContextType | undefined
>(undefined);

type SentenceProgressProviderProps = {
  children: ReactNode;
};

export function SentenceProgressProvider({
  children,
}: SentenceProgressProviderProps) {
  const { progress } = useAuth();
  const { sentences } = useSentence();
  const [learnedSentenceIds, setLearnedSentenceIds] = useState<
    string[]
  >([]);

  useEffect(() => {
    setLearnedSentenceIds(progress?.sentence.isLearned ?? []);
  }, [progress]);

  const markAsLearned = useCallback((id: string) => {
    setLearnedSentenceIds((prev) =>
      prev.includes(id) ? prev : [...prev, id],
    );

    void API_SENTENCE_PROGRESS.ADD(id)
      .then(() => API_SENTENCE_PROGRESS.GET_ALL())
      .then(setLearnedSentenceIds)
      .catch((error) => {
        setLearnedSentenceIds((prev) => prev.filter((learnedId) => learnedId !== id));
        console.error('Failed to mark sentence as learned:', error);
      });
  }, []);

  const isLearned = useCallback(
    (id: string) => learnedSentenceIds.includes(id),
    [learnedSentenceIds],
  );

  // Filter theo content — id không còn tồn tại không được đếm
  // (edge case: content thay đổi sau khi có progress — task section F).
  const learnedCount = learnedSentenceIds.filter((id) =>
    sentences.some((item) => item.id === id),
  ).length;

  const value = useMemo(
    () => ({
      learnedSentenceIds,
      learnedCount,
      isLearned,
      markAsLearned,
    }),
    [learnedSentenceIds, learnedCount, isLearned, markAsLearned],
  );

  return (
    <SentenceProgressContext.Provider value={value}>
      {children}
    </SentenceProgressContext.Provider>
  );
}

export function useSentenceProgress() {
  const context = useContext(SentenceProgressContext);

  if (!context) {
    throw new Error(
      'useSentenceProgress must be used inside SentenceProgressProvider'
    );
  }

  return context;
}
