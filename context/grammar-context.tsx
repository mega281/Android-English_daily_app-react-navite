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
  API_GRAMMAR,
  type GrammarSummary,
} from '@/services/grammar-API';

type GrammarContextType = {
  grammars: GrammarSummary[];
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

const GrammarContext =
  createContext<GrammarContextType | undefined>(undefined);

type GrammarProviderProps = {
  children: ReactNode;
};


export function GrammarProvider({
  children,
}: GrammarProviderProps) {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [Grammars, setGrammars] = useState<GrammarSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
//   const [learnedGrammarIds, setLearnedGrammarIds] = useState<
//     string[]
//   >([]);

  const reload = useCallback(async () => {
    if (!isAuthenticated || isAuthLoading) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      setGrammars(await API_GRAMMAR.GET_ALL());
    } catch (loadError) {
      setGrammars([]);
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'Unable to load grammar.',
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
      setGrammars([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    void reload();
  }, [isAuthenticated, isAuthLoading, reload]);

  const value = useMemo(
    () => ({
      grammars: Grammars,
      isLoading,
      error,
      reload,
    }),
    [Grammars, isLoading, error, reload],
  );

  return (
    <GrammarContext.Provider value={value}>
      {children}
    </GrammarContext.Provider>
  );
}

export function useGrammar() {
  const context = useContext(GrammarContext);

  if (!context) {
    throw new Error('useGrammar must be used inside GrammarProvider');
  }

  return context;
}