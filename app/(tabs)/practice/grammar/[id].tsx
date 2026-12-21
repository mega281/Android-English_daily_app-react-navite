import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react-native';

import { Screen } from '@/components/screen';
import { colors, radius, spacing, typography } from '@/constants/theme';
// import { grammarData } from '@/data/grammar';
import { useGrammarProgress } from '@/context/grammar-progress-context';

import { API_GRAMMAR, type Grammar } from '@/services/grammar-API';

import { useGrammar } from '@/context/grammar-context';


export default function GrammarDetailScreen() {
  const { grammars: grammarSummaries } = useGrammar();

  const { id } = useLocalSearchParams<{ id: string }>();

  const [grammar, setGrammar] = useState<Grammar | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadGrammar = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const detail = await API_GRAMMAR.GET(id);
        if (!cancelled) {
          setGrammar(detail);
        }
      } catch (loadError) {
        if (!cancelled) {
          setGrammar(null);
          setError(loadError instanceof Error ? loadError.message : 'Unable to load grammar.');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadGrammar();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const { isLearned, markAsLearned } = useGrammarProgress();

  // Previous/Next di chuyển theo thứ tự gốc của grammarData — ổn định
  // khi mark as learned (cùng pattern với Vocabulary detail).
  const currentIndex = grammarSummaries.findIndex((item) => item.id === id);

  const previousGrammar =
    currentIndex > 0 ? grammarSummaries[currentIndex - 1] : null;

  const nextGrammar =
    currentIndex >= 0 && currentIndex < grammarSummaries.length - 1
      ? grammarSummaries[currentIndex + 1]
      : null;

  if (isLoading || !grammar) {
    return (
      <Screen>
        <View style={styles.notFound}>
          <Text style={styles.notFoundTitle}>
            {isLoading ? 'Loading grammar...' : error || 'Grammar not found'}
          </Text>

          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Go back</Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  const learned = isLearned(grammar.id);

  const navigateToGrammar = (targetId: string) => {
    router.replace({
      pathname: '/practice/grammar/[id]',
      params: { id: targetId },
    });
  };

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Pressable style={styles.back} onPress={() => router.back()}>
          <ArrowLeft size={22} color={colors.text} />

          <Text style={styles.backText}>Grammar</Text>
        </Pressable>

        <View style={styles.header}>
          <View style={styles.levelBadge}>
            <Text style={styles.levelText}>{grammar.level}</Text>
          </View>

          <Text style={styles.title}>{grammar.title}</Text>
        </View>

        <View style={styles.prevNextRow}>
          <Pressable
            style={[
              styles.prevNextButton,
              !previousGrammar && styles.prevNextDisabled,
            ]}
            onPress={() =>
              previousGrammar &&
              navigateToGrammar(previousGrammar.id)
            }
            disabled={!previousGrammar}
          >
            <ChevronLeft
              size={18}
              color={
                previousGrammar
                  ? colors.text
                  : colors.textDisabled
              }
            />

            <Text
              style={[
                styles.prevNextText,
                !previousGrammar && styles.prevNextTextDisabled,
              ]}
            >
              Previous
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.prevNextButton,
              !nextGrammar && styles.prevNextDisabled,
            ]}
            onPress={() =>
              nextGrammar && navigateToGrammar(nextGrammar.id)
            }
            disabled={!nextGrammar}
          >
            <Text
              style={[
                styles.prevNextText,
                !nextGrammar && styles.prevNextTextDisabled,
              ]}
            >
              Next
            </Text>

            <ChevronRight
              size={18}
              color={
                nextGrammar ? colors.text : colors.textDisabled
              }
            />
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Explanation</Text>

          <View style={styles.explanationCard}>
            <Text style={styles.explanationText}>
              {grammar.explanation}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Structure</Text>

          <View style={styles.structureCard}>
            <Text style={styles.structureText}>
              {grammar.structure}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Examples</Text>

          <View style={styles.exampleCard}>
            {grammar.examples.map((example) => (
              <Text key={example} style={styles.exampleText}>
                {example}
              </Text>
            ))}
          </View>
        </View>

        <Pressable
          style={[styles.learnButton, learned && styles.learnedButton]}
          onPress={() => markAsLearned(grammar.id)}
          disabled={learned}
        >
          <Text style={styles.learnButtonText}>
            {learned ? '✓ Learned' : 'Mark as learned'}
          </Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },

  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },

  backText: {
    ...typography.bodyMedium,
    color: colors.text,
  },

  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },

  levelBadge: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.small,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginBottom: spacing.sm,
  },

  levelText: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '600',
  },

  title: {
    ...typography.heading,
    color: colors.text,
    textAlign: 'center',
  },

  prevNextRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },

  prevNextButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderRadius: radius.button,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },

  prevNextDisabled: {
    opacity: 0.6,
  },

  prevNextText: {
    ...typography.bodyMedium,
    color: colors.text,
  },

  prevNextTextDisabled: {
    color: colors.textDisabled,
  },

  section: {
    marginBottom: spacing.xl,
  },

  sectionTitle: {
    ...typography.subheading,
    color: colors.text,
    marginBottom: spacing.sm,
  },

  explanationCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },

  explanationText: {
    ...typography.body,
    color: colors.text,
  },

  structureCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.card,
    padding: spacing.lg,
    alignItems: 'center',
  },

  structureText: {
    ...typography.bodyMedium,
    color: colors.primary,
    fontWeight: '600',
    letterSpacing: 0.5,
  },

  exampleCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },

  exampleText: {
    ...typography.body,
    color: colors.text,
    marginBottom: spacing.sm,
  },

  learnButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.sm,
  },

  learnedButton: {
    backgroundColor: colors.success,
  },

  learnButtonText: {
    ...typography.bodyMedium,
    color: colors.white,
  },

  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },

  notFoundTitle: {
    ...typography.heading,
    color: colors.text,
    marginBottom: spacing.lg,
  },

  backButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },

  backButtonText: {
    ...typography.bodyMedium,
    color: colors.white,
  },
});