
import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Speech from 'expo-speech';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Headphones,
  RotateCcw,
  X,
} from 'lucide-react-native';
import { router } from 'expo-router';

import { Screen } from '@/components/screen';
import {
  colors,
  radius,
  spacing,
  typography,
} from '@/constants/theme';
import {
  usePracticeProgress,
} from '@/context/practice-progress-context';
import {
  getListeningLessons,
  type ListeningAttemptResult,
  type ListeningLesson,
} from '@/services/practice-API';

const SPEECH_LANGUAGE = 'en-US';

type SpeechRate = 0.75 | 1;

function shuffleQuestions<T>(questions: T[]): T[] {
  const shuffled = [...questions];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [
      shuffled[j],
      shuffled[i],
    ];
  }

  return shuffled;
}


export default function ListeningScreen() {
  const { saveListeningAttempt } = usePracticeProgress();
  const [listenings, setListenings] = useState<ListeningLesson[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [listeningIndex, setListeningIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<
    number | null
  >(null);
  const [answers, setAnswers] = useState<
    { questionIndex: number; answer: string }[]
  >([]);
  const [attemptResults, setAttemptResults] = useState<
    ListeningAttemptResult[] | null
  >(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechRate, setSpeechRate] = useState<SpeechRate>(1);
  const [score, setScore] = useState(0);

  const [englishVoices, setEnglishVoices] = useState<Speech.Voice[]>([]);
  useEffect(() => {
    let active = true;
    getListeningLessons()
      .then((lessons) => {
        if (active) setListenings(shuffleQuestions(lessons));
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(error instanceof Error ? error.message : 'Unable to load Listening lessons.');
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const loadVoices = async () => {
        const voices = await Speech.getAvailableVoicesAsync();

        const filteredVoices = voices.filter(
        (voice) =>
            voice.language.startsWith('en') &&
            voice.identifier,
        );

        setEnglishVoices(filteredVoices);
    };

    loadVoices();
    }, []);

  const currentListening = listenings[listeningIndex];
  const currentQuestion = currentListening?.questions[questionIndex];

  const scriptText = (currentListening?.script ?? [])
    .map((line) => line.text)
    .join(' ');

  const totalQuestions = listenings.reduce(
    (sum, listening) => sum + listening.questions.length,
    0,
  );

  const isLastQuestion =
    listeningIndex === listenings.length - 1 &&
    questionIndex === (currentListening?.questions.length ?? 0) - 1;
  const isLastQuestionInLesson =
    questionIndex === (currentListening?.questions.length ?? 0) - 1;

  const isAnswered = selectedOptionIndex !== null;
  const currentResult = attemptResults?.find(
    (result) => result.questionIndex === questionIndex,
  );
  const isCorrect = currentResult?.isCorrect ?? false;

  useEffect(() => {
    return () => {
      Speech.stop();
    };
  }, []);

    const handleSpeak = async () => {
        if (isSpeaking) {
            await Speech.stop();
            setIsSpeaking(false);
            return;
        }

        const randomVoice =
            englishVoices.length > 0
            ? englishVoices[
                Math.floor(Math.random() * englishVoices.length)
                ]
            : undefined;

        setIsSpeaking(true);

        Speech.speak(scriptText, {
            language: randomVoice?.language ?? SPEECH_LANGUAGE,
            voice: randomVoice?.identifier,
            rate: speechRate,

            onDone: () => {
            setIsSpeaking(false);
            },

            onStopped: () => {
            setIsSpeaking(false);
            },

            onError: () => {
            setIsSpeaking(false);
            },
        });
    };

  const handleRateChange = async (rate: SpeechRate) => {
    if (rate === speechRate) {
      return;
    }

    if (isSpeaking) {
      await Speech.stop();
      setIsSpeaking(false);
    }

    setSpeechRate(rate);
  };

  const handleSelectAnswer = (optionIndex: number) => {
    if (isAnswered || !currentQuestion) {
      return;
    }

    const nextAnswers = [
      ...answers,
      {
        questionIndex,
        answer: currentQuestion.options[optionIndex],
      },
    ];

    setAnswers(nextAnswers);
    setSelectedOptionIndex(optionIndex);

    if (questionIndex === currentListening.questions.length - 1) {
      setIsSubmitting(true);
      setSubmitError(null);
      saveListeningAttempt(currentListening.id, nextAnswers)
        .then((attempt) => {
          setAttemptResults(attempt.results);
          setScore((previous) => previous + attempt.score);
        })
        .catch((error: unknown) => {
          setSubmitError(error instanceof Error ? error.message : 'Unable to save this Listening attempt.');
        })
        .finally(() => setIsSubmitting(false));
    }
  };

  const handleNext = async () => {
    await Speech.stop();
    setIsSpeaking(false);

    if (isLastQuestion) {
      return;
    }

    if (questionIndex < currentListening.questions.length - 1) {
      setQuestionIndex((prev) => prev + 1);
    } else {
      setListeningIndex((prev) => prev + 1);
      setQuestionIndex(0);
      setAnswers([]);
      setAttemptResults(null);
    }
    setSelectedOptionIndex(null);
    setSubmitError(null);
  };

  const handleRetry = async () => {
    await Speech.stop();
    setIsSpeaking(false);

    setListenings(shuffleQuestions(listenings));
    setListeningIndex(0);
    setQuestionIndex(0);
    setSelectedOptionIndex(null);
      setAnswers([]);
      setAttemptResults(null);
    setScore(0);
    };

  const handleBack = async () => {
    await Speech.stop();
    setIsSpeaking(false);
    router.back();
  };

  if (isLoading || !currentListening || !currentQuestion) {
    return (
      <Screen>
        <View style={styles.content}>
          <Text style={styles.subtitle}>
            {isLoading ? 'Loading Listening lessons...' : loadError ?? 'No Listening lessons are available.'}
          </Text>
          {loadError && (
            <Pressable onPress={handleBack} style={styles.resultBackButton}>
              <Text style={styles.resultBackText}>Back to Practice</Text>
            </Pressable>
          )}
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          onPress={handleBack}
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
          <View style={styles.titleRow}>
            <View style={styles.titleIcon}>
              <Headphones
                size={24}
                color={colors.primary}
              />
            </View>

            <View style={styles.titleContent}>
              <Text style={styles.title}>
                Listening
              </Text>

              <Text style={styles.subtitle}>
                Listen carefully and choose the correct answer.
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.progressHeader}>
          <Text style={styles.progressText}>
            Exercise {listeningIndex + 1} / {listenings.length}
          </Text>

          <Text style={styles.scoreText}>
            Score: {score}
          </Text>
        </View>

        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${
                  ((listeningIndex + 1) /
                    listenings.length) *
                  100
                }%`,
              },
            ]}
          />
        </View>

        <View style={styles.audioCard}>
          <Text style={styles.audioLabel}>
            LISTEN
          </Text>

          <Text style={styles.audioHint}>
            Listen to the sentence before answering.
          </Text>

          <Pressable
            onPress={handleSpeak}
            style={({ pressed }) => [
              styles.playButton,
              pressed && styles.pressed,
            ]}
          >
            {isSpeaking ? (
              <View style={styles.stopIcon}>
                <View style={styles.stopSquare} />
              </View>
            ) : (
              <Headphones
                size={28}
                color={colors.white}
              />
            )}

            <Text style={styles.playButtonText}>
              {isSpeaking ? 'Stop' : 'Play'}
            </Text>
          </Pressable>

          <View style={styles.speedContainer}>
            <Text style={styles.speedLabel}>
              Speed
            </Text>

            <View style={styles.speedButtons}>
              <Pressable
                onPress={() =>
                  handleRateChange(0.75)
                }
                style={[
                  styles.speedButton,
                  speechRate === 0.75 &&
                    styles.speedButtonSelected,
                ]}
              >
                <Text
                  style={[
                    styles.speedText,
                    speechRate === 0.75 &&
                      styles.speedTextSelected,
                  ]}
                >
                  0.75x
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  handleRateChange(1)
                }
                style={[
                  styles.speedButton,
                  speechRate === 1 &&
                    styles.speedButtonSelected,
                ]}
              >
                <Text
                  style={[
                    styles.speedText,
                    speechRate === 1 &&
                      styles.speedTextSelected,
                  ]}
                >
                  1x
                </Text>
              </Pressable>
            </View>
          </View>
        </View>

        <View style={styles.questionCard}>
          <Text style={styles.questionLabel}>
            QUESTION
          </Text>

          <Text style={styles.question}>
            {currentQuestion.question}
          </Text>
        </View>

        <View style={styles.optionsContainer}>
            {currentQuestion.options.map((option, optionIndex) => {
            const selected = selectedOptionIndex === optionIndex;
            const correct = option === currentResult?.correctAnswer;

            const isCorrectAnswer = isAnswered && correct;
            const isIncorrectAnswer = isAnswered && selected && !correct;

            return (
                <Pressable
                key={option}
                onPress={() => handleSelectAnswer(optionIndex)}
                style={({ pressed }) => [
                    styles.option,
                    isCorrectAnswer && styles.optionCorrect,
                    isIncorrectAnswer && styles.optionIncorrect,
                    pressed && !isAnswered && styles.optionPressed,
                ]}
                >
                <View style={styles.optionIndicator}>
                    {isAnswered && correct ? (
                    <Check
                        size={18}
                        color={colors.primary}
                    />
                    ) : isAnswered && selected ? (
                    <X
                        size={18}
                        color={colors.text}
                    />
                    ) : (
                    <Text style={styles.optionIndicatorText}>
                        {String.fromCharCode(65 + optionIndex)}
                    </Text>
                    )}
                </View>

                <Text
                    style={[
                    styles.optionText,
                    isCorrectAnswer && styles.optionTextCorrect,
                    isIncorrectAnswer && styles.optionTextIncorrect,
                    ]}
                >
                    {option}
                </Text>
                </Pressable>
            );
            })}
        </View>

        {isAnswered && attemptResults && (
          <View
            style={[
              styles.feedback,
              isCorrect
                ? styles.feedbackCorrect
                : styles.feedbackIncorrect,
            ]}
          >
            <View style={styles.feedbackIcon}>
              {isCorrect ? (
                <Check
                  size={20}
                  color={colors.primary}
                />
              ) : (
                <X
                  size={20}
                  color={colors.text}
                />
              )}
            </View>

            <View style={styles.feedbackContent}>
              <Text style={styles.feedbackTitle}>
                {isCorrect
                  ? 'Correct!'
                  : 'Not quite right'}
              </Text>

              {!isCorrect && currentResult && (
                <Text style={styles.feedbackText}>
                  Correct answer: {currentResult.correctAnswer}
                </Text>
              )}
            </View>
          </View>
        )}

        {submitError && (
          <Text style={styles.errorText}>{submitError}</Text>
        )}

        {isAnswered
          && questionIndex === currentListening.questions.length - 1
          && !attemptResults && (
          <Pressable
            onPress={() => {
              if (!isSubmitting) {
                setIsSubmitting(true);
                setSubmitError(null);
                saveListeningAttempt(currentListening.id, answers)
                  .then((attempt) => {
                    setAttemptResults(attempt.results);
                    setScore((previous) => previous + attempt.score);
                  })
                  .catch((error: unknown) => {
                    setSubmitError(error instanceof Error ? error.message : 'Unable to save this Listening attempt.');
                  })
                  .finally(() => setIsSubmitting(false));
              }
            }}
            disabled={isSubmitting}
            style={styles.nextButton}
          >
            <Text style={styles.nextButtonText}>
              {isSubmitting
                ? 'Saving attempt...'
                : submitError
                  ? 'Retry saving answers'
                  : 'Submit answers'}
            </Text>
            <ArrowRight size={20} color={colors.white} />
          </Pressable>
        )}

        {isAnswered && !isLastQuestion && (
          <Pressable
            onPress={handleNext}
            disabled={isSubmitting || (isLastQuestionInLesson && !attemptResults)}
            style={styles.nextButton}
          >
            <Text style={styles.nextButtonText}>
              {isLastQuestionInLesson ? 'Next lesson' : 'Next question'}
            </Text>

            <ArrowRight
              size={20}
              color={colors.white}
            />
          </Pressable>
        )}

        {isAnswered && isLastQuestion && attemptResults && (
          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>
              Practice complete!
            </Text>

            <Text style={styles.resultScore}>
              {score} / {totalQuestions}
            </Text>

            <Text style={styles.resultText}>
              {score === totalQuestions
                ? 'Perfect! Excellent listening.'
                : 'Good job! Keep practicing to improve your listening.'}
            </Text>

            <View style={styles.resultActions}>
              <Pressable
                onPress={handleRetry}
                style={styles.retryButton}
              >
                <RotateCcw
                  size={18}
                  color={colors.primary}
                />

                <Text style={styles.retryButtonText}>
                  Try again
                </Text>
              </Pressable>

              <Pressable
                onPress={handleBack}
                style={styles.resultBackButton}
              >
                <Text style={styles.resultBackText}>
                  Back to Practice
                </Text>
              </Pressable>
            </View>
          </View>
        )}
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

  header: {
    marginBottom: spacing.lg,
  },

  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  titleIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.small,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },

  titleContent: {
    flex: 1,
  },

  title: {
    ...typography.heading,
    color: colors.text,
    marginBottom: spacing.xs,
  },

  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },

  progressText: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  scoreText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },

  progressTrack: {
    height: 6,
    backgroundColor: colors.border,
    borderRadius: radius.round,
    overflow: 'hidden',
    marginBottom: spacing.lg,
  },

  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.round,
  },

  errorText: {
    ...typography.caption,
    color: colors.error,
    textAlign: 'center',
    marginBottom: spacing.md,
  },

  audioCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.md,
  },

  audioLabel: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: spacing.xs,
  },

  audioHint: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },

  playButton: {
    minWidth: 140,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
  },

  playButtonText: {
    ...typography.bodyMedium,
    color: colors.white,
  },

  pressed: {
    opacity: 0.8,
  },

  stopIcon: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },

  stopSquare: {
    width: 14,
    height: 14,
    borderRadius: 2,
    backgroundColor: colors.white,
  },

  speedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.lg,
    gap: spacing.md,
  },

  speedLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  speedButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },

  speedButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.round,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },

  speedButtonSelected: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },

  speedText: {
    ...typography.small,
    color: colors.textSecondary,
    fontWeight: '600',
  },

  speedTextSelected: {
    color: colors.primary,
  },

  questionCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.card,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },

  questionLabel: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: spacing.sm,
  },

  question: {
    ...typography.bodyMedium,
    color: colors.text,
    lineHeight: 24,
  },

  optionsContainer: {
    gap: spacing.sm,
  },

  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    padding: spacing.md,
  },

  optionPressed: {
    opacity: 0.75,
  },

  optionCorrect: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.card,
    padding: spacing.md,
  },

  optionIncorrect: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.border,
    borderWidth: 1,
    borderColor: colors.textSecondary,
    borderRadius: radius.card,
    padding: spacing.md,
  },

  optionText: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },

  optionTextCorrect: {
    ...typography.bodyMedium,
    color: colors.primary,
    flex: 1,
  },

  optionTextIncorrect: {
    ...typography.bodyMedium,
    color: colors.text,
    flex: 1,
  },

  optionIndicator: {
    width: 32,
    height: 32,
    borderRadius: radius.round,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },

  optionIndicatorText: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '700',
  },

  feedback: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.card,
    padding: spacing.md,
    marginTop: spacing.md,
  },

  feedbackCorrect: {
    backgroundColor: colors.primaryLight,
  },

  feedbackIncorrect: {
    backgroundColor: colors.border,
  },

  feedbackIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.round,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },

  feedbackContent: {
    flex: 1,
  },

  feedbackTitle: {
    ...typography.bodyMedium,
    color: colors.text,
    marginBottom: spacing.xs,
  },

  feedbackText: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    paddingVertical: spacing.md,
    marginTop: spacing.md,
  },

  nextButtonText: {
    ...typography.bodyMedium,
    color: colors.white,
  },

  resultCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    padding: spacing.xl,
    alignItems: 'center',
    marginTop: spacing.md,
  },

  resultTitle: {
    ...typography.subheading,
    color: colors.text,
    marginBottom: spacing.sm,
  },

  resultScore: {
    ...typography.display,
    color: colors.primary,
    marginBottom: spacing.sm,
  },

  resultText: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.lg,
  },

  resultActions: {
    width: '100%',
    gap: spacing.sm,
  },

  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.button,
    paddingVertical: spacing.md,
  },

  retryButtonText: {
    ...typography.bodyMedium,
    color: colors.primary,
  },

  resultBackButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
  },

  resultBackText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
});
