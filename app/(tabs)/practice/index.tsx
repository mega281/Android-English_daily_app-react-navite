import { useMemo, useState } from 'react';
import { router } from 'expo-router';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  GraduationCap,
  Headphones,
  Languages,
  Mic,
  Repeat2,
  RotateCcw,
} from 'lucide-react-native';

import { Screen } from '@/components/screen';
import {
  colors,
  radius,
  spacing,
  typography,
} from '@/constants/theme';
import { useVocabulary } from '@/context/vocabulary-context';
import { useVocabularyProgress } from '@/context/vocabulary-progress-context';

const practiceModules = [
  {
    title: 'Listening',
    description:
      'Improve your',
    info: '5 exercises',
    icon: Headphones,
    route: '/practice/listening',
  },
  {
    title: 'Speaking',
    description:
      'Record your voice, replay it, and move through speaking prompts.',
    info: 'Voice practice',
    icon: Mic,
    route: '/practice/speaking',
  },
  {
    title: 'Listen & Repeat',
    description:
      'Listen to a sentence and repeat it as many times as you need.',
    info: 'Custom repeats',
    icon: Repeat2,
    route: '/practice/repeat',
  },
  {
    title: 'Grammar',
    description:
      'Review grammar structures with clear explanations and examples.',
    info: '5 structures',
    icon: GraduationCap,
    route: '/practice/grammar',
  },
  {
    title: 'Sentence',
    description:
      'Study full sentences with meanings and related vocabulary.',
    info: '5 sentences',
    icon: Languages,
    route: '/practice/sentence',
  },
] as const;

type PracticeMode = 'menu' | 'vocabulary';

export default function PracticeScreen() {
  const [mode, setMode] = useState<PracticeMode>('menu');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const { vocabularies } = useVocabulary();
  const { isLearned, markAsLearned } = useVocabularyProgress();

  const reviewWords = useMemo(
    () => vocabularies.filter((item) => !isLearned(item.id)),
    [vocabularies, isLearned],
  );

  const currentWord = reviewWords[currentIndex];

  const handleNext = () => {
    setShowAnswer(false);

    if (currentIndex < reviewWords.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  const handleMarkAsLearned = () => {
    if (!currentWord) {
      return;
    }

    markAsLearned(currentWord.id);
    setShowAnswer(false);

    if (currentIndex >= reviewWords.length - 1) {
      setCurrentIndex(0);
    }
  };

  const handleStartReview = () => {
    setCurrentIndex(0);
    setShowAnswer(false);
    setMode('vocabulary');
  };

  const handleBackToMenu = () => {
    setShowAnswer(false);
    setCurrentIndex(0);
    setMode('menu');
  };

  if (mode === 'vocabulary') {
    return (
      <Screen>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            onPress={handleBackToMenu}
            style={styles.backButton}
          >
            <ArrowLeft
              size={20}
              color={colors.text}
            />

            <Text style={styles.backText}>
              Practice
            </Text>
          </Pressable>

          <View style={styles.header}>
            <Text style={styles.title}>
              Vocabulary Review
            </Text>

            <Text style={styles.subtitle}>
              Review words you have not learned yet.
            </Text>
          </View>

          {!currentWord ? (
            <View style={styles.completedCard}>
              <View style={styles.completedIcon}>
                <Check
                  size={28}
                  color={colors.primary}
                />
              </View>

              <Text style={styles.completedTitle}>
                All words learned!
              </Text>

              <Text style={styles.completedText}>
                Great job. You have reviewed all available
                vocabulary.
              </Text>

              <Pressable
                onPress={handleBackToMenu}
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>
                  Back to Practice
                </Text>
              </Pressable>
            </View>
          ) : (
            <>
              <View style={styles.reviewHeader}>
                <Text style={styles.reviewCount}>
                  {currentIndex + 1} / {reviewWords.length}
                </Text>

                <Text style={styles.reviewLabel}>
                  Words to review
                </Text>
              </View>

              <View style={styles.flashcard}>
                <Text style={styles.level}>
                  {currentWord.level}
                </Text>

                <Text style={styles.word}>
                  {currentWord.word}
                </Text>

                {currentWord.pronunciation && (
                  <Text style={styles.pronunciation}>
                    {currentWord.pronunciation}
                  </Text>
                )}

                {currentWord.partOfSpeech && (
                  <View style={styles.partOfSpeechBadge}>
                    <Text style={styles.partOfSpeechText}>
                      {currentWord.partOfSpeech.toUpperCase()}
                    </Text>
                  </View>
                )}

                {!showAnswer ? (
                  <Pressable
                    onPress={() => setShowAnswer(true)}
                    style={styles.primaryButton}
                  >
                    <Text style={styles.primaryButtonText}>
                      Show answer
                    </Text>
                  </Pressable>
                ) : (
                  <View style={styles.answer}>
                    <View style={styles.answerSection}>
                      <Text style={styles.answerLabel}>
                        Meaning
                      </Text>

                      <Text style={styles.meaning}>
                        {currentWord.meaning}
                      </Text>
                    </View>

                    <View style={styles.answerSection}>
                      <Text style={styles.answerLabel}>
                        Examples
                      </Text>

                      {currentWord.examples.map((example) => (
                        <Text
                          key={example}
                          style={styles.example}
                        >
                          {example}
                        </Text>
                      ))}
                    </View>
                  </View>
                )}
              </View>

              {showAnswer && (
                <View style={styles.actions}>
                  <Pressable
                    onPress={handleMarkAsLearned}
                    style={styles.learnedButton}
                  >
                    <Check
                      size={20}
                      color={colors.white}
                    />

                    <Text style={styles.learnedButtonText}>
                      Mark as learned
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={handleNext}
                    style={styles.nextButton}
                  >
                    <Text style={styles.nextButtonText}>
                      Next word
                    </Text>

                    <ArrowRight
                      size={20}
                      color={colors.primary}
                    />
                  </Pressable>
                </View>
              )}

              {!showAnswer && (
                <Pressable
                  onPress={handleNext}
                  style={styles.skipButton}
                >
                  <RotateCcw
                    size={18}
                    color={colors.textSecondary}
                  />

                  <Text style={styles.skipButtonText}>
                    Skip for now
                  </Text>
                </Pressable>
              )}
            </>
          )}
        </ScrollView>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Practice</Text>

          <Text style={styles.subtitle}>
            Practice English at your own pace.
          </Text>
        </View>

        <Pressable
          onPress={handleStartReview}
          style={({ pressed }) => [
            styles.vocabularyCard,
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.vocabularyIcon}>
            <Repeat2
              size={24}
              color={colors.primary}
            />
          </View>

          <View style={styles.cardContent}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>
                Vocabulary Review
              </Text>

              <ArrowRight
                size={20}
                color={colors.textSecondary}
              />
            </View>

            <Text style={styles.description}>
              Review vocabulary words and build your memory.
            </Text>

            <Text style={styles.info}>
              {reviewWords.length} words to review
            </Text>
          </View>
        </Pressable>

        <View style={styles.modules}>
          {practiceModules.map((module) => {
            const Icon = module.icon;

            return (
              <Pressable

                key={module.title}
                  onPress={() => {
                  if (module.title === 'Listening') {
                      console.log('Listening module pressed');
                      router.push(module.route);
                    }

                  if (module.title === 'Speaking') {
                    console.log('Speaking module pressed');
                    router.push(module.route);
                  }
                  if (module.title === 'Listen & Repeat') {
                    console.log('Listen & Repeat module pressed');
                    router.push(module.route);
                  }
                  if (module.title === 'Grammar') {
                    console.log('Grammar module pressed');
                    router.push(module.route);
                  }
                  if (module.title === 'Sentence') {
                    console.log('Sentence module pressed');
                    router.push(module.route);
                  }
                }}
                style={({ pressed }) => [
                  styles.card,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.iconContainer}>
                  <Icon
                    size={24}
                    color={colors.primary}
                  />
                </View>

                <View style={styles.cardContent}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>
                      {module.title}
                    </Text>

                    <ArrowRight
                      size={20}
                      color={colors.textSecondary}
                    />
                  </View>

                  <Text style={styles.description}>
                    {module.description}
                  </Text>

                  <Text style={styles.info}>
                    {module.info}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.tipCard}>
          <Text style={styles.tipTitle}>
            Daily practice
          </Text>

          <Text style={styles.tipText}>
            Even 10 minutes of practice every day can help
            you build a stronger English habit.
          </Text>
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

  title: {
    ...typography.heading,
    color: colors.text,
    marginBottom: spacing.xs,
  },

  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
  },

  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },

  backText: {
    ...typography.bodyMedium,
    color: colors.text,
  },

  vocabularyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    borderRadius: radius.card,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.primary,
    marginBottom: spacing.md,
  },

  vocabularyIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.small,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },

  modules: {
    gap: spacing.md,
  },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },

  pressed: {
    opacity: 0.8,
  },

  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: radius.small,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },

  cardContent: {
    flex: 1,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },

  cardTitle: {
    ...typography.subheading,
    color: colors.text,
  },

  description: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: spacing.sm,
  },

  info: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '600',
  },

  tipCard: {
    marginTop: spacing.xl,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.card,
    padding: spacing.lg,
  },

  tipTitle: {
    ...typography.bodyMedium,
    color: colors.text,
    marginBottom: spacing.xs,
  },

  tipText: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 20,
  },

  reviewHeader: {
    marginBottom: spacing.md,
  },

  reviewCount: {
    ...typography.subheading,
    color: colors.text,
  },

  reviewLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },

  flashcard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
  },

  level: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '600',
    marginBottom: spacing.md,
  },

  word: {
    ...typography.display,
    color: colors.text,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },

  pronunciation: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },

  partOfSpeechBadge: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.round,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginBottom: spacing.xl,
  },

  partOfSpeechText: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '600',
  },

  primaryButton: {
    width: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.sm,
  },

  primaryButtonText: {
    ...typography.bodyMedium,
    color: colors.white,
  },

  answer: {
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.lg,
  },

  answerSection: {
    marginBottom: spacing.lg,
  },

  answerLabel: {
    ...typography.small,
    color: colors.textSecondary,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },

  meaning: {
    ...typography.body,
    color: colors.text,
  },

  example: {
    ...typography.body,
    color: colors.text,
    marginBottom: spacing.xs,
  },

  exampleMeaning: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  familyList: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.small,
    overflow: 'hidden',
  },

  familyItem: {
    flexDirection: 'row',
    padding: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  familyLabel: {
    width: 75,
    ...typography.small,
    color: colors.textSecondary,
    fontWeight: '600',
  },

  familyInfo: {
    flex: 1,
  },

  familyWord: {
    ...typography.bodyMedium,
    color: colors.text,
  },

  familyMeaning: {
    ...typography.small,
    color: colors.textSecondary,
  },

  actions: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },

  learnedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    paddingVertical: spacing.md,
  },

  learnedButtonText: {
    ...typography.bodyMedium,
    color: colors.white,
  },

  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.button,
    borderWidth: 1,
    borderColor: colors.primary,
    paddingVertical: spacing.md,
  },

  nextButtonText: {
    ...typography.bodyMedium,
    color: colors.primary,
  },

  skipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
    paddingVertical: spacing.sm,
  },

  skipButtonText: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  completedCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
  },

  completedIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.round,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },

  completedTitle: {
    ...typography.subheading,
    color: colors.text,
    marginBottom: spacing.xs,
  },

  completedText: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.md,
  },
});
