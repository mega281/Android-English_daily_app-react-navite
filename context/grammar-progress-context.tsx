import {
  createContext,
  useEffect,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

// import { grammarData } from '@/data/grammar';
import { useGrammar } from './grammar-context';
import { useAuth } from '@/context/auth-context';
import { API_GRAMMAR_PROGRESS } from '@/services/progress/grammar-progress-API';

// ============================================================================
// Grammar progress — frontend-only, in-memory (KHÔNG persistence).
//
// Mirror của GrammarProgress sẽ triển khai ở backend:
//   GrammarProgress { userId, isLearned: [grammarId] }
// → context lưu learnedGrammarIds: string[] trong phiên hiện tại.
// Khi có backend: thay internals bên dưới bằng API call, giữ nguyên
// interface useGrammarProgress() để UI không phải đổi.
// Không thêm progress/isLearned vào Grammar content (data ownership).
// ============================================================================

type GrammarProgressContextType = {
  learnedGrammarIds: string[];
  learnedCount: number;
  isLearned: (id: string) => boolean;
  markAsLearned: (id: string) => void;
};

const GrammarProgressContext = createContext<
  GrammarProgressContextType | undefined
>(undefined);

type GrammarProgressProviderProps = {
  children: ReactNode;
};

export function GrammarProgressProvider({
  children,
}: GrammarProgressProviderProps) {
  const { grammars } = useGrammar();
  const { progress } = useAuth();
  const [learnedGrammarIds, setLearnedGrammarIds] = useState<
    string[]
  >([]);

  useEffect(() => {
    setLearnedGrammarIds(progress?.grammar.isLearned ?? []);
  }, [progress]);

  const markAsLearned = useCallback((id: string) => {
    setLearnedGrammarIds((prev) =>
      prev.includes(id) ? prev : [...prev, id],
    );

    void API_GRAMMAR_PROGRESS.ADD(id)
      .then(() => API_GRAMMAR_PROGRESS.GET_ALL())
      .then(setLearnedGrammarIds)
      .catch((error) => {
        setLearnedGrammarIds((prev) => prev.filter((learnedId) => learnedId !== id));
        console.error('Failed to mark grammar as learned:', error);
      });
  }, []);

  const isLearned = useCallback(
    (id: string) => learnedGrammarIds.includes(id),
    [learnedGrammarIds],
  );

  // Filter theo content — id không còn tồn tại không được đếm
  // (edge case: content thay đổi sau khi có progress — task section F).
  const learnedCount = learnedGrammarIds.filter((id) =>
    grammars.some((item) => item.id === id),
  ).length;

  const value = useMemo(
    () => ({
      learnedGrammarIds,
      learnedCount,
      isLearned,
      markAsLearned,
    }),
    [learnedGrammarIds, learnedCount, isLearned, markAsLearned],
  );

  return (
    <GrammarProgressContext.Provider value={value}>
      {children}
    </GrammarProgressContext.Provider>
  );
}

export function useGrammarProgress() {
  const context = useContext(GrammarProgressContext);

  if (!context) {
    throw new Error(
      'useGrammarProgress must be used inside GrammarProgressProvider'
    );
  }

  return context;
}
