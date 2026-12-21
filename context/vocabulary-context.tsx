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
  totalVocabularyCount: number;
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  reload: () => Promise<void>;
  loadMore: () => Promise<void>;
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
  const [totalVocabularyCount, setTotalVocabularyCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!isAuthenticated || isAuthLoading) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const page = await API_VOCABULARY.GET_PAGE();
      setVocabularies(page.items);
      setTotalVocabularyCount(page.total);
      setHasMore(page.hasMore);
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

  const loadMore = useCallback(async () => {
    if (!isAuthenticated || isLoading || isLoadingMore || !hasMore) {
      return;
    }

    setIsLoadingMore(true);
    try {
      const page = await API_VOCABULARY.GET_PAGE(20, vocabularies.length);
      setVocabularies((current) => {
        const currentIds = new Set(current.map((item) => item.id));
        return [...current, ...page.items.filter((item) => !currentIds.has(item.id))];
      });
      setTotalVocabularyCount(page.total);
      setHasMore(page.hasMore);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'Unable to load more vocabulary.',
      );
    } finally {
      setIsLoadingMore(false);
    }
  }, [hasMore, isAuthenticated, isLoading, isLoadingMore, vocabularies.length]);

  useEffect(() => {
    if (isAuthLoading) {
      return;
    }

    if (!isAuthenticated) {
      setVocabularies([]);
      setTotalVocabularyCount(0);
      setHasMore(false);
      setError(null);
      setIsLoading(false);
      return;
    }

    void reload();
  }, [isAuthenticated, isAuthLoading, reload]);

  const value = useMemo(
    () => ({
      vocabularies,
      totalVocabularyCount,
      isLoading,
      isLoadingMore,
      hasMore,
      error,
      reload,
      loadMore,
    }),
    [vocabularies, totalVocabularyCount, isLoading, isLoadingMore, hasMore, error, reload, loadMore],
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