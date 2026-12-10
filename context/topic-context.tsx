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
  vocabularyLoading: boolean;
  vocabularyError: string | null;
  reloadTopics: () => Promise<void>;
  loadTopicContent: (topicId: string) => Promise<void>;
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
  const [vocabularyLoading, setVocabularyLoading] = useState(false);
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
      const content = await getAllVocabularyTopicBySlug(topic.title_slug);
      setVocabularyByTopic((current) => ({
        ...current,
        [topicId]: content.vocabulary,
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
      vocabularyLoading,
      vocabularyError,
      reloadTopics,
      loadTopicContent,
    }),
    [
      topics,
      topicsLoading,
      topicsError,
      vocabularyByTopic,
      vocabularyLoading,
      vocabularyError,
      reloadTopics,
      loadTopicContent,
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