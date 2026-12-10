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
  API_SENTENCE,
  type SentenceSummary,
} from '@/services/sentence-API';

type SentenceContextType = {
  sentences: SentenceSummary[];
  isLoading: boolean;
  error: string | null;
  reload: () => Promise<void>;
//   learnedVocabularyIds: string[];
//   isLearned: (id: string) => boolean;
//   markAsLearned: (id: string) => void;
//   learnedCount: number;
//   unlearnedCount: number;
//   totalCount: number;
//   progress: number;
};

const SentenceContext =
  createContext<SentenceContextType | undefined>(undefined);

type SentenceProviderProps = {
  children: ReactNode;
};


export function SentenceProvider({
  children,
}: SentenceProviderProps) {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [sentences, setSentences] = useState<SentenceSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
//   const [learnedSentenceIds, setLearnedSentenceIds] = useState<
//     string[]
//   >([]);

  const reload = useCallback(async () => {
    if (!isAuthenticated || isAuthLoading) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      setSentences(await API_SENTENCE.GET_ALL());
    } catch (loadError) {
      setSentences([]);
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'Unable to load sentence.',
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
      setSentences([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    void reload();
  }, [isAuthenticated, isAuthLoading, reload]);

  const value = useMemo(
    () => ({
      sentences,
      isLoading,
      error,
      reload,
    }),
    [sentences, isLoading, error, reload],
  );

  return (
    <SentenceContext.Provider value={value}>
      {children}
    </SentenceContext.Provider>
  );
}

export function useSentence() {
  const context = useContext(SentenceContext);

  if (!context) {
    throw new Error('useSentence must be used inside SentenceProvider');
  }

  return context;
}