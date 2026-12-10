import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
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
  Mic,
  Play,
  RotateCcw,
  Square,
} from 'lucide-react-native';
import { router } from 'expo-router';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';

import { Screen } from '@/components/screen';
import {
  colors,
  radius,
  spacing,
  typography,
} from '@/constants/theme';
import { sentenceData } from '@/data/sentence';

const SPEECH_LANGUAGE = 'en-US';

type SpeechRate = 0.75 | 1 | 1.25;

function shuffleItems<T>(items: T[]): T[] {
  return [...items].sort(() => Math.random() - 0.5);
}

function formatDuration(milliseconds: number) {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export default function RepeatScreen() {
  const [questions, setQuestions] = useState(() =>
    shuffleItems(sentenceData),
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [recordingUri, setRecordingUri] = useState<string | null>(
    null,
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechRate, setSpeechRate] = useState<SpeechRate>(1);
  const [englishVoices, setEnglishVoices] = useState<
    Speech.Voice[]
  >([]);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);

  const recorder = useAudioRecorder(
    RecordingPresets.HIGH_QUALITY,
  );

  const recorderState = useAudioRecorderState(recorder);

  const player = useAudioPlayer(
    recordingUri ? { uri: recordingUri } : null,
  );

  const playerStatus = useAudioPlayerStatus(player);

  const currentItem = questions[currentIndex];

  const hasRecording = recordingUri !== null;
  const isRecording = recorderState.isRecording;
  const isPlaying = playerStatus.playing;

  const isLastQuestion =
    currentIndex === questions.length - 1;

  const progress = useMemo(
    () =>
      isCompleted
        ? 100
        : ((currentIndex + 1) / questions.length) * 100,
    [currentIndex, isCompleted, questions.length],
  );

  // Load English voices
  useEffect(() => {
    const loadVoices = async () => {
      try {
        const voices =
          await Speech.getAvailableVoicesAsync();

        const filteredVoices = voices.filter(
          (voice) =>
            voice.language.startsWith('en') &&
            Boolean(voice.identifier),
        );

        setEnglishVoices(filteredVoices);
      } catch {
        setEnglishVoices([]);
      }
    };

    loadVoices();
  }, []);

  // Keep audio cleanup fresh so unmount always sees the latest state
  const audioCleanupRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    audioCleanupRef.current = () => {
      Speech.stop();
      player.pause();

      if (isRecording) {
        recorder.stop();
      }

      void setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });
    };
  });

  // Stop speech, playback and recording when leaving screen
  useEffect(() => {
    return () => audioCleanupRef.current();
  }, []);

  const handleBack = async () => {
    if (isRecording) {
      await recorder.stop();

      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });
    }

    await Speech.stop();
    player.pause();

    router.back();
  };

  const handleSpeak = async () => {
    if (isSpeaking) {
      await Speech.stop();
      setIsSpeaking(false);
      return;
    }

    await Speech.stop();

    const randomVoice =
      englishVoices.length > 0
        ? englishVoices[
            Math.floor(
              Math.random() * englishVoices.length,
            )
          ]
        : undefined;

    setIsSpeaking(true);

    Speech.speak(currentItem.sentence, {
      language:
        randomVoice?.language ?? SPEECH_LANGUAGE,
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

  const handleRateChange = async (
    rate: SpeechRate,
  ) => {
    if (rate === speechRate) {
      return;
    }

    if (isSpeaking) {
      await Speech.stop();
      setIsSpeaking(false);
    }

    setSpeechRate(rate);
  };

  const handleStartRecording = async () => {
    setErrorText(null);

    await Speech.stop();
    setIsSpeaking(false);

    player.pause();

    const permission =
      await requestRecordingPermissionsAsync();

    if (!permission.granted) {
      setErrorText(
        'Microphone permission is needed to record your voice.',
      );
      return;
    }

    await setAudioModeAsync({
      allowsRecording: true,
      playsInSilentMode: true,
    });

    setRecordingUri(null);

    await recorder.prepareToRecordAsync();
    recorder.record();
  };

  const handleStopRecording = async () => {
    await recorder.stop();

    await setAudioModeAsync({
      allowsRecording: false,
      playsInSilentMode: true,
    });

    setRecordingUri(recorder.uri);
  };

  const handleReplay = async () => {
    if (!hasRecording || isRecording) {
      return;
    }

    if (isPlaying) {
      player.pause();
      return;
    }

    await player.seekTo(0);
    player.play();
  };

  const handleTryAgain = () => {
    player.pause();
    setRecordingUri(null);
    setErrorText(null);
  };

  const handleNext = async () => {
    if (isRecording) {
      await handleStopRecording();
    }

    player.pause();
    setRecordingUri(null);
    setErrorText(null);

    if (isLastQuestion) {
      setIsCompleted(true);
      return;
    }

    setCurrentIndex((prev) => prev + 1);
  };

  const handlePracticeAgain = async () => {
    await Speech.stop();

    player.pause();

    setQuestions(shuffleItems(sentenceData));
    setCurrentIndex(0);
    setRecordingUri(null);
    setErrorText(null);
    setIsCompleted(false);
    setIsSpeaking(false);
  };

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
              <Mic
                size={24}
                color={colors.primary}
              />
            </View>

            <View style={styles.titleContent}>
              <Text style={styles.title}>
                Listen & Repeat
              </Text>

              <Text style={styles.subtitle}>
                Listen to the sentence, repeat it, and
                replay your recording.
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.progressHeader}>
          <Text style={styles.progressText}>
            {isCompleted
              ? 'Practice complete'
              : `Sentence ${currentIndex + 1} / ${questions.length}`}
          </Text>

          <Text style={styles.progressText}>
            {Math.round(progress)}%
          </Text>
        </View>

        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${progress}%`,
              },
            ]}
          />
        </View>

        {isCompleted ? (
          <View style={styles.completedCard}>
            <View style={styles.completedIcon}>
              <Check
                size={28}
                color={colors.primary}
              />
            </View>

            <Text style={styles.completedTitle}>
              Listen & Repeat complete!
            </Text>

            <Text style={styles.completedText}>
              You finished all {questions.length} sentences.
            </Text>

            <View style={styles.completedActions}>
              <Pressable
                onPress={handleBack}
                style={({ pressed }) => [
                  styles.completeButton,
                  pressed && styles.pressed,
                ]}
              >
                <Check
                  size={20}
                  color={colors.white}
                />

                <Text style={styles.completeButtonText}>
                  Complete
                </Text>
              </Pressable>

              <Pressable
                onPress={handlePracticeAgain}
                style={({ pressed }) => [
                  styles.practiceAgainButton,
                  pressed && styles.pressed,
                ]}
              >
                <RotateCcw
                  size={18}
                  color={colors.primary}
                />

                <Text
                  style={
                    styles.practiceAgainButtonText
                  }
                >
                  Practice again
                </Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <>
            <View style={styles.sentenceCard}>
              <Text style={styles.sentenceLabel}>
                LISTEN & REPEAT
              </Text>

              <Text style={styles.sentence}>
                {currentItem.sentence}
              </Text>
            </View>

            <View style={styles.listenCard}>
              <Text style={styles.listenTitle}>
                1. Listen
              </Text>

              <Text style={styles.listenHint}>
                Listen carefully before recording your
                voice.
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
                  <Play
                    size={24}
                    color={colors.white}
                    fill={colors.white}
                  />
                )}

                <Text style={styles.playButtonText}>
                  {isSpeaking ? 'Stop' : 'Play sentence'}
                </Text>
              </Pressable>

              <View style={styles.speedContainer}>
                <Text style={styles.speedLabel}>
                  Speed
                </Text>

                <View style={styles.speedButtons}>
                  {[0.75, 1, 1.25].map((rate) => (
                    <Pressable
                      key={rate}
                      onPress={() =>
                        handleRateChange(
                          rate as SpeechRate,
                        )
                      }
                      style={[
                        styles.speedButton,
                        speechRate === rate &&
                          styles.speedButtonSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.speedText,
                          speechRate === rate &&
                            styles.speedTextSelected,
                        ]}
                      >
                        {rate}x
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>

            <View style={styles.recordCard}>
              <Text style={styles.recordTitle}>
                2. Repeat
              </Text>

              <View
                style={[
                  styles.micCircle,
                  isRecording &&
                    styles.micCircleActive,
                ]}
              >
                <Mic
                  size={30}
                  color={
                    isRecording
                      ? colors.white
                      : colors.primary
                  }
                />
              </View>

              <Text style={styles.recordStatus}>
                {isRecording
                  ? 'Recording...'
                  : hasRecording
                    ? 'Recording ready'
                    : 'Repeat the sentence'}
              </Text>

              <Text style={styles.recordTime}>
                {formatDuration(
                  recorderState.durationMillis,
                )}
              </Text>

              {errorText && (
                <Text style={styles.errorText}>
                  {errorText}
                </Text>
              )}

              <Pressable
                onPress={
                  isRecording
                    ? handleStopRecording
                    : handleStartRecording
                }
                style={({ pressed }) => [
                  styles.recordButton,
                  isRecording &&
                    styles.stopButton,
                  pressed && styles.pressed,
                ]}
              >
                {isRecording ? (
                  <Square
                    size={20}
                    color={colors.white}
                    fill={colors.white}
                  />
                ) : (
                  <Mic
                    size={20}
                    color={colors.white}
                  />
                )}

                <Text style={styles.recordButtonText}>
                  {isRecording
                    ? 'Stop recording'
                    : 'Start recording'}
                </Text>
              </Pressable>
            </View>

            <View style={styles.actions}>
              <Pressable
                onPress={handleReplay}
                disabled={!hasRecording || isRecording}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  (!hasRecording || isRecording) &&
                    styles.disabledButton,
                  pressed &&
                    hasRecording &&
                    !isRecording &&
                    styles.pressed,
                ]}
              >
                <Play
                  size={20}
                  color={
                    hasRecording && !isRecording
                      ? colors.primary
                      : colors.textDisabled
                  }
                  fill={
                    hasRecording && !isRecording
                      ? colors.primary
                      : colors.textDisabled
                  }
                />

                <Text
                  style={[
                    styles.secondaryButtonText,
                    (!hasRecording || isRecording) &&
                      styles.disabledButtonText,
                  ]}
                >
                  {isPlaying
                    ? 'Pause replay'
                    : 'Replay'}
                </Text>
              </Pressable>

              <Pressable
                onPress={handleTryAgain}
                disabled={!hasRecording || isRecording}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  (!hasRecording || isRecording) &&
                    styles.disabledButton,
                  pressed &&
                    hasRecording &&
                    !isRecording &&
                    styles.pressed,
                ]}
              >
                <RotateCcw
                  size={20}
                  color={
                    hasRecording && !isRecording
                      ? colors.primary
                      : colors.textDisabled
                  }
                />

                <Text
                  style={[
                    styles.secondaryButtonText,
                    (!hasRecording || isRecording) &&
                      styles.disabledButtonText,
                  ]}
                >
                  Try again
                </Text>
              </Pressable>
            </View>

            <Pressable
              onPress={handleNext}
              disabled={!hasRecording}
              style={({ pressed }) => [
                styles.nextButton,
                !hasRecording &&
                  styles.nextButtonDisabled,
                pressed &&
                  hasRecording &&
                  styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.nextButtonText,
                  !hasRecording &&
                    styles.nextButtonTextDisabled,
                ]}
              >
                {isLastQuestion
                  ? 'Finish practice'
                  : 'Next sentence'}
              </Text>

              <ArrowRight
                size={20}
                color={
                  hasRecording
                    ? colors.white
                    : colors.textDisabled
                }
              />
            </Pressable>
          </>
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

  sentenceCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.card,
    padding: spacing.xl,
    marginBottom: spacing.md,
  },

  sentenceLabel: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: spacing.md,
  },

  sentence: {
    ...typography.subheading,
    color: colors.text,
    lineHeight: 28,
  },

  listenCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.md,
  },

  listenTitle: {
    ...typography.bodyMedium,
    color: colors.text,
    marginBottom: spacing.xs,
  },

  listenHint: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },

  playButton: {
    minWidth: 170,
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

  stopIcon: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },

  stopSquare: {
    width: 12,
    height: 12,
    borderRadius: 2,
    backgroundColor: colors.white,
  },

  speedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.lg,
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

  recordCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.md,
  },

  recordTitle: {
    ...typography.bodyMedium,
    color: colors.text,
    marginBottom: spacing.lg,
  },

  micCircle: {
    width: 72,
    height: 72,
    borderRadius: radius.round,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },

  micCircleActive: {
    backgroundColor: colors.primary,
  },

  recordStatus: {
    ...typography.bodyMedium,
    color: colors.text,
    marginBottom: spacing.xs,
  },

  recordTime: {
    ...typography.display,
    color: colors.primary,
    marginBottom: spacing.md,
  },

  errorText: {
    ...typography.caption,
    color: colors.error,
    textAlign: 'center',
    marginBottom: spacing.md,
  },

  recordButton: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    paddingVertical: spacing.md,
  },

  stopButton: {
    backgroundColor: colors.error,
  },

  recordButtonText: {
    ...typography.bodyMedium,
    color: colors.white,
  },

  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },

  secondaryButton: {
    flex: 1,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.button,
    borderWidth: 1,
    borderColor: colors.primary,
    paddingHorizontal: spacing.md,
  },

  secondaryButtonText: {
    ...typography.bodyMedium,
    color: colors.primary,
  },

  disabledButton: {
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },

  disabledButtonText: {
    color: colors.textDisabled,
  },

  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    paddingVertical: spacing.md,
  },

  nextButtonDisabled: {
    backgroundColor: colors.border,
  },

  nextButtonText: {
    ...typography.bodyMedium,
    color: colors.white,
  },

  nextButtonTextDisabled: {
    color: colors.textDisabled,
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
    textAlign: 'center',
    marginBottom: spacing.xs,
  },

  completedText: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.lg,
  },

  completedActions: {
    width: '100%',
    gap: spacing.sm,
  },

  completeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    paddingVertical: spacing.md,
  },

  completeButtonText: {
    ...typography.bodyMedium,
    color: colors.white,
  },

  practiceAgainButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.button,
    paddingVertical: spacing.md,
  },

  practiceAgainButtonText: {
    ...typography.bodyMedium,
    color: colors.primary,
  },

  pressed: {
    opacity: 0.8,
  },
});