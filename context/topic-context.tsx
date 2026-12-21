import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

// import { useAuth } from '@/context/auth-context';
import {
  getAllTopics,
  getAllVocabularyTopicBySlug,
  type Topic,
} from '@/services/topic-API';
import { useAuth } from '@/context/auth-context';
import type { Vocabulary } from '@/services/vocabulary-API';

type TopicContextValue = {
  topics: Topic[];
  topicsLoading: boolean;
  topicsError: string | null;
  vocabularyByTopic: Record<string, Vocabulary[]>;
  vocabularyPageByTopic: Record<string, { total: number; limit: number; offset: number; hasMore: boolean }>;
  vocabularyLoading: boolean;
  vocabularyLoadingMore: boolean;
  vocabularyError: string | null;
  reloadTopics: () => Promise<void>;
  loadTopicContent: (topicId: string) => Promise<void>;
  loadMoreTopicContent: (topicId: string) => Promise<Vocabulary[]>;
};

const TopicContext = createContext<TopicContextValue | undefined>(undefined);

export function TopicContentProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [topicsLoading, setTopicsLoading] = useState(false);
  const [topicsError, setTopicsError] = useState<string | null>(null);
  const [vocabularyByTopic, setVocabularyByTopic] = useState<
    Record<string, Vocabulary[]>
  >({});
  const [vocabularyPageByTopic, setVocabularyPageByTopic] = useState<
    Record<string, { total: number; limit: number; offset: number; hasMore: boolean }>
  >({});
  const [vocabularyLoading, setVocabularyLoading] = useState(false);
  const [vocabularyLoadingMore, setVocabularyLoadingMore] = useState(false);
  const [vocabularyError, setVocabularyError] = useState<string | null>(null);

  const reloadTopics = useCallback(async () => {
    if (!isAuthenticated) {
      setTopics([]);
      setTopicsError(null);
      return;
    }

    setTopicsLoading(true);
    setTopicsError(null);

    try {
      setTopics(await getAllTopics());
      // console.log('Topics loaded successfully.', topics);
    } catch (loadError) {
      setTopicsError(
        loadError instanceof Error
          ? loadError.message
          : 'Unable to load topics.',
      );
    } finally {
      setTopicsLoading(false);
    }
  }, [isAuthenticated]);

  const loadTopicContent = useCallback(async (topicId: string) => {
    if (!isAuthenticated) {
      setVocabularyError('Please sign in to load content.');
      return;
    }

    if (vocabularyByTopic[topicId]) return;

    const topic = topics.find((item) => item.id === topicId);
    if (!topic) {
      setVocabularyError('Topic not found');
      return;
    }

    setVocabularyLoading(true);
    setVocabularyError(null);

    try {
      const content = await getAllVocabularyTopicBySlug(topic.title_slug, 20, 0);
      setVocabularyByTopic((current) => ({
        ...current,
        [topicId]: content.vocabulary,
      }));
      setVocabularyPageByTopic((current) => ({
        ...current,
        [topicId]: content.pagination,
      }));
    } catch (loadError) {
      setVocabularyError(
        loadError instanceof Error
          ? loadError.message
          : 'Unable to load vocabulary.',
      );
    } finally {
      setVocabularyLoading(false);
    }
  }, [isAuthenticated, topics, vocabularyByTopic]);

  const loadMoreTopicContent = useCallback(async (topicId: string) => {
    const topic = topics.find((item) => item.id === topicId);
    const page = vocabularyPageByTopic[topicId];
    if (!isAuthenticated || !topic || !page?.hasMore || vocabularyLoadingMore) {
      return [];
    }

    setVocabularyLoadingMore(true);
    setVocabularyError(null);
    try {
      const content = await getAllVocabularyTopicBySlug(
        topic.title_slug,
        20,
        (vocabularyByTopic[topicId] ?? []).length,
      );
      setVocabularyByTopic((current) => {
        const existing = current[topicId] ?? [];
        const ids = new Set(existing.map((item) => item.id));
        return {
          ...current,
          [topicId]: [...existing, ...content.vocabulary.filter((item) => !ids.has(item.id))],
        };
      });
      setVocabularyPageByTopic((current) => ({
        ...current,
        [topicId]: content.pagination,
      }));
      return content.vocabulary;
    } catch (loadError) {
      setVocabularyError(
        loadError instanceof Error
          ? loadError.message
          : 'Unable to load more vocabulary.',
      );
      return [];
    } finally {
      setVocabularyLoadingMore(false);
    }
  }, [isAuthenticated, topics, vocabularyByTopic, vocabularyLoadingMore, vocabularyPageByTopic]);

  useEffect(() => {
    if (!isAuthenticated) return;
    void reloadTopics();
  }, [isAuthenticated, reloadTopics]);

  const value = useMemo(
    () => ({
      topics,
      topicsLoading,
      topicsError,
      vocabularyByTopic,
      vocabularyPageByTopic,
      vocabularyLoading,
      vocabularyLoadingMore,
      vocabularyError,
      reloadTopics,
      loadTopicContent,
      loadMoreTopicContent,
    }),
    [
      topics,
      topicsLoading,
      topicsError,
      vocabularyByTopic,
      vocabularyPageByTopic,
      vocabularyLoading,
      vocabularyLoadingMore,
      vocabularyError,
      reloadTopics,
      loadTopicContent,
      loadMoreTopicContent,
    ],
  );

  return (
    <TopicContext.Provider value={value}>
      {children}
    </TopicContext.Provider>
  );
}

export function useTopicContent() {
  const context = useContext(TopicContext);

  if (!context) {
    throw new Error('useTopicContent must be used inside TopicContentProvider');
  }

  return context;
}