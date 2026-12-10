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
  API_VOCABULARY,
  type Vocabulary,
} from '@/services/vocabulary-API';
type VocabularyContextType = {
  vocabularies: Vocabulary[];
  isLoading: boolean;
  error: string | null;
  reload: () => Promise<void>;
};

const VocabularyContext =
  createContext<VocabularyContextType | undefined>(undefined);

type VocabularyProviderProps = {
  children: ReactNode;
};

export function VocabularyProvider({
  children,
}: VocabularyProviderProps) {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [vocabularies, setVocabularies] = useState<Vocabulary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!isAuthenticated || isAuthLoading) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      setVocabularies(await API_VOCABULARY.GET_ALL());
    } catch (loadError) {
      setVocabularies([]);
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'Unable to load vocabulary.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, isAuthLoading]);

  useEffect(() => {
    if (isAuthLoading) {
      return;
    }

    if (!isAuthenticated) {
      setVocabularies([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    void reload();
  }, [isAuthenticated, isAuthLoading, reload]);

  const value = useMemo(
    () => ({
      vocabularies,
      isLoading,
      error,
      reload,
    }),
    [vocabularies, isLoading, error, reload],
  );

  return (
    <VocabularyContext.Provider value={value}>
      {children}
    </VocabularyContext.Provider>
  );
}

export function useVocabulary() {
  const context = useContext(VocabularyContext);

  if (!context) {
    throw new Error(
      'useVocabulary must be used inside VocabularyProvider',
    );
  }

  return context;
}

// ============================================================================
// Topic helpers (dùng chung bởi topic list + vocabulary detail)
// ============================================================================

// Sắp xếp hiển thị: từ CHƯA học đứng trước, từ ĐÃ học đẩy xuống cuối.
// Stable partition — giữ nguyên thứ tự tương đối trong từng nhóm.
// Không mutate mảng gốc: index/id trong dataset không bao giờ đổi.
export function sortLearnedLast<T extends { id: string }>(
  items: T[],
  learnedIds: string[],
): T[] {
  const learnedSet = new Set(learnedIds);

  const unlearned = items.filter(
    (item) => !learnedSet.has(item.id),
  );

  const learned = items.filter((item) =>
    learnedSet.has(item.id),
  );

  return [...unlearned, ...learned];
}

// Danh sách từ vựng của một topic: lọc theo groups rồi áp learned sorting.
// Topic list và vocabulary detail (Previous/Next) dùng chung hàm này
// để đảm bảo thứ tự hiển thị luôn giống nhau.
export function getTopicVocabulary(
  topicId: string,
  learnedIds: string[],
  vocabulary: Vocabulary[],
): Vocabulary[] {
  const inTopic = vocabulary.filter((item) =>
    item.groups.includes(topicId),
  );

  return sortLearnedLast(inTopic, learnedIds);
}