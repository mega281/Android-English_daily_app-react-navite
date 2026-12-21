import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';
import { Screen } from '@/components/screen';
import {
  colors,
  radius,
  spacing,
  typography,
} from '@/constants/theme';
import { type VocabularyLevel } from '@/services/vocabulary-API';
import { useAuth } from '@/context/auth-context';
// import { grammarData } from '@/data/grammar';
import { useGrammar } from '@/context/grammar-context';
// import { sentenceData } from '@/data/sentence';
import { useSentence } from '@/context/sentence-context'
import { usePracticeProgress } from '@/context/practice-progress-context';
import { useGrammarProgress } from '@/context/grammar-progress-context';
import { useSentenceProgress } from '@/context/sentence-progress-context';
import { useVocabulary } from '@/context/vocabulary-context';
import { useVocabularyProgress } from '@/context/vocabulary-progress-context';

const levels: VocabularyLevel[] = [
  'A1',
  'A2',
  'B1',
  'B2',
  'C1',
];

export default function ProgressScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const { refreshSession } = useAuth();
  const {
    totalVocabularyCount,
    reload: reloadVocabularies,
  } = useVocabulary();
  const { learnedVocabularyIds, levelStats } = useVocabularyProgress();

  const { grammars, reload: reloadGrammars } = useGrammar()
  const { isLearned: isGrammarLearned } = useGrammarProgress();

  const { sentences, reload: reloadSentences } = useSentence()
  const { isLearned: isSentenceLearned } = useSentenceProgress();
  const {
    listeningAttempts,
    speakingAttempts,
    progressError,
    reloadPracticeProgress,
  } = usePracticeProgress();

  const handleRefresh = async () => {
    setRefreshing(true);

    try {
      await Promise.all([
        refreshSession(),
        reloadVocabularies(),
        reloadGrammars(),
        reloadSentences(),
        reloadPracticeProgress(),
      ]);
    } catch (error) {
      console.warn('Unable to refresh progress:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const totalAnswers = listeningAttempts.reduce(
    (sum, attempt) => sum + attempt.totalQuestions,
    0,
  );

  const correctAnswers = listeningAttempts.reduce(
    (sum, attempt) => sum + attempt.score,
    0,
  );

  const listeningAccuracy =
    totalAnswers === 0
      ? 0
      : Math.round((correctAnswers / totalAnswers) * 100);
  const scoredSpeakingAttempts = speakingAttempts.filter(
    (attempt) => attempt.aiScored,
  );
  const averageSpeakingScore = scoredSpeakingAttempts.length === 0
    ? 0
    : Math.round(
        scoredSpeakingAttempts.reduce((sum, attempt) => sum + attempt.score, 0)
          / scoredSpeakingAttempts.length,
      );

  const totalWords = totalVocabularyCount;
  const learnedWords = learnedVocabularyIds.length;

  const notLearnedWords = totalWords - learnedWords;

  const progressPercentage =
    totalWords === 0
      ? 0
      : Math.round((learnedWords / totalWords) * 100);

  const totalGrammar = grammars.length;

  const learnedGrammar = grammars.filter((item) =>
    isGrammarLearned(item.id),
  ).length;

  const remainingGrammar = totalGrammar - learnedGrammar;

  const grammarPercentage =
    totalGrammar === 0
      ? 0
      : Math.round((learnedGrammar / totalGrammar) * 100);

  const totalSentences = sentences.length;

  const learnedSentences = sentences.filter((item) =>
    isSentenceLearned(item.id),
  ).length;

  const remainingSentences = totalSentences - learnedSentences;

  const sentencePercentage =
    totalSentences === 0
      ? 0
      : Math.round((learnedSentences / totalSentences) * 100);

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void handleRefresh()}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.title}>Progress</Text>

          <Text style={styles.subtitle}>
            Track your English learning journey.
          </Text>
        </View>
        {progressError && (
          <Text style={styles.errorText}>
            Practice progress could not be loaded: {progressError}
          </Text>
        )}

        {/* Overall Progress */}
        <View style={styles.progressCard}>
          <Text style={styles.cardLabel}>OVERALL PROGRESS</Text>

          <View style={styles.progressHeader}>
            <View>
              <Text style={styles.progressNumber}>
                {learnedWords} / {totalWords}
              </Text>

              <Text style={styles.progressLabel}>
                words learned
              </Text>
            </View>

            <Text style={styles.percentage}>
              {progressPercentage}%
            </Text>
          </View>

          <View style={styles.progressBackground}>
            <View
              style={[
                styles.progress,
                {
                  width: `${progressPercentage}%`,
                },
              ]}
            />
          </View>
        </View>

        {/* Vocabulary Summary */}
        <Text style={styles.sectionTitle}>
          Vocabulary
        </Text>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {totalWords}
            </Text>

            <Text style={styles.statLabel}>
              Total words
            </Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {learnedWords}
            </Text>

            <Text style={styles.statLabel}>
              Learned
            </Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {notLearnedWords}
            </Text>

            <Text style={styles.statLabel}>
              Remaining
            </Text>
          </View>
        </View>

        {/* Grammar Summary */}
        <Text style={styles.sectionTitle}>
          Grammar
        </Text>

        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <View>
              <Text style={styles.summaryLabel}>
                GRAMMAR PROGRESS
              </Text>

              <Text style={styles.summaryValue}>
                {learnedGrammar} / {totalGrammar} structures
                learned
              </Text>
            </View>

            <Text style={styles.summaryPercentage}>
              {grammarPercentage}%
            </Text>
          </View>

          <View style={styles.progressBackgroundLight}>
            <View
              style={[
                styles.summaryBarFill,
                {
                  width: `${grammarPercentage}%`,
                },
              ]}
            />
          </View>

          <View style={styles.summaryFooter}>
            <Text style={styles.summaryFooterText}>
              Structures remaining
            </Text>

            <Text style={styles.summaryFooterValue}>
              {remainingGrammar}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Speaking</Text>
        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <View>
              <Text style={styles.summaryLabel}>SPEAKING ATTEMPTS</Text>
              <Text style={styles.summaryValue}>
                {scoredSpeakingAttempts.length === 0
                  ? 'No AI-scored attempts yet'
                  : `Average AI score: ${averageSpeakingScore}/100`}
              </Text>
            </View>
            <Text style={styles.summaryPercentage}>
              {speakingAttempts.length}
            </Text>
          </View>
          <View style={styles.summaryFooter}>
            <Text style={styles.summaryFooterText}>All saved attempts</Text>
            <Text style={styles.summaryFooterValue}>{speakingAttempts.length}</Text>
          </View>
        </View>

        {/* Sentences Summary */}
        <Text style={styles.sectionTitle}>
          Sentences
        </Text>

        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <View>
              <Text style={styles.summaryLabel}>
                SENTENCES PROGRESS
              </Text>

              <Text style={styles.summaryValue}>
                {learnedSentences} / {totalSentences} sentences
                learned
              </Text>
            </View>

            <Text style={styles.summaryPercentage}>
              {sentencePercentage}%
            </Text>
          </View>

          <View style={styles.progressBackgroundLight}>
            <View
              style={[
                styles.summaryBarFill,
                {
                  width: `${sentencePercentage}%`,
                },
              ]}
            />
          </View>

          <View style={styles.summaryFooter}>
            <Text style={styles.summaryFooterText}>
              Sentences remaining
            </Text>

            <Text style={styles.summaryFooterValue}>
              {remainingSentences}
            </Text>
          </View>
        </View>

        {/* Listening Summary */}
        <Text style={styles.sectionTitle}>
          Listening
        </Text>

        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <View>
              <Text style={styles.summaryLabel}>
                LISTENING ACCURACY
              </Text>

              <Text style={styles.summaryValue}>
                {totalAnswers === 0
                  ? 'No attempts yet'
                  : `${correctAnswers} / ${totalAnswers} correct`}
              </Text>
            </View>

            <Text style={styles.summaryPercentage}>
              {listeningAccuracy}%
            </Text>
          </View>

          <View style={styles.progressBackgroundLight}>
            <View
              style={[
                styles.summaryBarFill,
                {
                  width: `${listeningAccuracy}%`,
                },
              ]}
            />
          </View>

          <View style={styles.summaryFooter}>
            <Text style={styles.summaryFooterText}>
              Completed attempts
            </Text>

            <Text style={styles.summaryFooterValue}>
              {listeningAttempts.length}
            </Text>
          </View>
        </View>

        {/* Progress by Level */}
        <Text style={styles.sectionTitle}>
          Progress by Level
        </Text>

        <View style={styles.levelCard}>
          {levels.map((level, index) => {
            const levelProgress = levelStats.find((item) => item.level === level);
            const levelTotal = levelProgress?.total ?? 0;
            const levelLearned = levelProgress?.learned ?? 0;

            const levelPercentage =
              levelTotal === 0
                ? 0
                : Math.round(
                    (levelLearned / levelTotal) * 100,
                  );

            return (
              <View
                key={level}
                style={[
                  styles.levelRow,
                  index === levels.length - 1 &&
                    styles.levelRowLast,
                ]}
              >
                <View style={styles.levelInfo}>
                  <View style={styles.levelBadge}>
                    <Text style={styles.levelBadgeText}>
                      {level}
                    </Text>
                  </View>

                  <Text style={styles.levelCount}>
                    {levelLearned} / {levelTotal}
                  </Text>
                </View>

                <View style={styles.levelProgressContainer}>
                  <View style={styles.levelProgressBackground}>
                    <View
                      style={[
                        styles.levelProgress,
                        {
                          width: `${levelPercentage}%`,
                        },
                      ]}
                    />
                  </View>

                  <Text style={styles.levelPercentage}>
                    {levelPercentage}%
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
  },

  header: {
    marginBottom: spacing.xl,
  },

  errorText: {
    ...typography.caption,
    color: colors.error,
    marginBottom: spacing.md,
  },

  title: {
    ...typography.heading,
    color: colors.text,
    marginBottom: spacing.xs,
  },

  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
  },

  progressCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.card,
    padding: spacing.xl,
    marginBottom: spacing.xxl,
  },

  cardLabel: {
    ...typography.small,
    color: colors.white,
    opacity: 0.85,
    marginBottom: spacing.md,
  },

  progressHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },

  progressNumber: {
    ...typography.heading,
    color: colors.white,
  },

  progressLabel: {
    ...typography.caption,
    color: colors.white,
    opacity: 0.85,
    marginTop: spacing.xs,
  },

  percentage: {
    ...typography.heading,
    color: colors.white,
  },

  progressBackground: {
    height: 8,
    backgroundColor: colors.overlay,
    borderRadius: radius.round,
    overflow: 'hidden',
  },

  progress: {
    height: '100%',
    backgroundColor: colors.white,
    borderRadius: radius.round,
  },

  sectionTitle: {
    ...typography.subheading,
    color: colors.text,
    marginBottom: spacing.md,
  },

  statsContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xxl,
  },

  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },

  statNumber: {
    ...typography.heading,
    color: colors.text,
    marginBottom: spacing.xs,
  },

  statLabel: {
    ...typography.small,
    color: colors.textSecondary,
  },

  levelCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },

  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.xxl,
  },

  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.md,
  },

  summaryLabel: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },

  summaryValue: {
    ...typography.subheading,
    color: colors.text,
  },

  summaryPercentage: {
    ...typography.heading,
    color: colors.primary,
  },

  progressBackgroundLight: {
    height: 8,
    backgroundColor: colors.border,
    borderRadius: radius.round,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },

  summaryBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.round,
  },

  summaryFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  summaryFooterText: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  summaryFooterValue: {
    ...typography.bodyMedium,
    color: colors.text,
  },

  levelRow: {
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  levelRowLast: {
    borderBottomWidth: 0,
  },

  levelInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },

  levelBadge: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.small,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },

  levelBadgeText: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '600',
  },

  levelCount: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  levelProgressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },

  levelProgressBackground: {
    flex: 1,
    height: 6,
    backgroundColor: colors.border,
    borderRadius: radius.round,
    overflow: 'hidden',
  },

  levelProgress: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.round,
  },

  levelPercentage: {
    width: 42,
    textAlign: 'right',
    ...typography.small,
    color: colors.primary,
    fontWeight: '600',
  },
});
