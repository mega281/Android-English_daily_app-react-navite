import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { useVocabulary } from '@/context/vocabulary-context';
import { useAuth } from '@/context/auth-context';
import { API_VOCABULARY_PROGRESS } from '@/services/progress/vocabulary-progress-API';

type VocabularyProgressContextType = {
  learnedVocabularyIds: string[];
  learnedCount: number;
  isLearned: (id: string) => boolean;
  markAsLearned: (id: string) => void;
  unlearnedCount: number;
  totalCount: number;
  progress: number;
};

const VocabularyProgressContext = createContext<
  VocabularyProgressContextType | undefined
>(undefined);

type VocabularyProgressProviderProps = {
  children: ReactNode;
};

export function VocabularyProgressProvider({
  children,
}: VocabularyProgressProviderProps) {
  const { vocabularies } = useVocabulary();
  const { progress: authProgress } = useAuth();
  const [learnedVocabularyIds, setLearnedVocabularyIds] = useState<
    string[]
  >([]);

  useEffect(() => {
    setLearnedVocabularyIds(authProgress?.vocabulary.isLearned ?? []);
  }, [authProgress]);

  const markAsLearned = useCallback((id: string) => {
    setLearnedVocabularyIds((prev) =>
      prev.includes(id) ? prev : [...prev, id],
    );

    void API_VOCABULARY_PROGRESS.ADD(id)
      .then(async () => {
        const updatedIds = await API_VOCABULARY_PROGRESS.GET_ALL();
        setLearnedVocabularyIds(updatedIds);
      })
      .catch((error) => {
        console.error('Failed to mark vocabulary as learned:', error);
      });
  }, []);

  const isLearned = useCallback(
    (id: string) => learnedVocabularyIds.includes(id),
    [learnedVocabularyIds],
  );

  const totalCount = vocabularies.length;
  const learnedCount = learnedVocabularyIds.filter((id) =>
    vocabularies.some((item) => item.id === id),
  ).length;
  const unlearnedCount = totalCount - learnedCount;
  const progress = totalCount === 0 ? 0 : learnedCount / totalCount;

  const value = useMemo(
    () => ({
      learnedVocabularyIds,
      learnedCount,
      isLearned,
      markAsLearned,
      unlearnedCount,
      totalCount,
      progress,
    }),
    [
      learnedVocabularyIds,
      learnedCount,
      isLearned,
      markAsLearned,
      unlearnedCount,
      totalCount,
      progress,
    ],
  );

  return (
    <VocabularyProgressContext.Provider value={value}>
      {children}
    </VocabularyProgressContext.Provider>
  );
}

export function useVocabularyProgress() {
  const context = useContext(VocabularyProgressContext);

  if (!context) {
    throw new Error(
      'useVocabularyProgress must be used inside VocabularyProgressProvider',
    );
  }

  return context;
}