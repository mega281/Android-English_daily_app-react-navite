import { useEffect, useMemo, useRef, useState } from 'react';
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
import { speakingData as speakingPrompts } from '@/data/speaking';

function formatDuration(milliseconds: number) {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export default function SpeakingScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const [recordingUri, setRecordingUri] =
    useState<string | null>(null);

  const [errorText, setErrorText] =
    useState<string | null>(null);

  const [isCompleted, setIsCompleted] = useState(false);

  const recorder = useAudioRecorder(
    RecordingPresets.HIGH_QUALITY,
  );

  const recorderState = useAudioRecorderState(recorder);

  const player = useAudioPlayer(
    recordingUri ? { uri: recordingUri } : null,
  );

  const playerStatus = useAudioPlayerStatus(player);

  const currentPrompt = speakingPrompts[currentIndex];

  const hasRecording = recordingUri !== null;

  const isRecording = recorderState.isRecording;

  const isPlaying = playerStatus.playing;

  const isLastPrompt =
    currentIndex === speakingPrompts.length - 1;

  const progress = useMemo(
    () =>
      isCompleted
        ? 100
        : ((currentIndex + 1) /
            speakingPrompts.length) *
          100,
    [currentIndex, isCompleted],
  );

  // Keep audio cleanup fresh so unmount always sees the latest state
  const audioCleanupRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    audioCleanupRef.current = () => {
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

  // Stop playback and recording when leaving screen
  useEffect(() => {
    return () => audioCleanupRef.current();
  }, []);

  // --------------------------------------------------
  // BACK
  // --------------------------------------------------

  const handleBack = async () => {
    try {
      if (isRecording) {
        await recorder.stop();
      }

      player.pause();

      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });
    } catch (error) {
      console.log('Error leaving speaking screen:', error);
    } finally {
      router.back();
    }
  };

  // --------------------------------------------------
  // START RECORDING
  // --------------------------------------------------

  const handleStartRecording = async () => {
    try {
      setErrorText(null);

      // Stop replay if currently playing
      player.pause();

      // Request microphone permission
      const permission =
        await requestRecordingPermissionsAsync();

      if (!permission.granted) {
        setErrorText(
          'Microphone permission is needed to record your voice.',
        );
        return;
      }

      // Configure audio for recording
      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });

      // Remove previous recording
      setRecordingUri(null);

      // Prepare recorder
      await recorder.prepareToRecordAsync();

      // Start recording
      recorder.record();
    } catch (error) {
      console.error('Start recording error:', error);

      setErrorText(
        'Unable to start recording. Please try again.',
      );

      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });
    }
  };

  // --------------------------------------------------
  // STOP RECORDING
  // --------------------------------------------------

  const handleStopRecording = async () => {
    try {
      await recorder.stop();

      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });

      const uri = recorder.uri;

      if (!uri) {
        setErrorText(
          'The recording could not be saved. Please try again.',
        );
        return;
      }

      setRecordingUri(uri);
      setErrorText(null);
    } catch (error) {
      console.error('Stop recording error:', error);

      setErrorText(
        'Unable to save the recording. Please try again.',
      );

      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });
    }
  };

  // --------------------------------------------------
  // REPLAY
  // --------------------------------------------------

  const handleReplay = async () => {
    if (!hasRecording || isRecording) {
      return;
    }

    try {
      if (isPlaying) {
        player.pause();
        return;
      }

      await player.seekTo(0);

      player.play();
    } catch (error) {
      console.error('Replay error:', error);

      setErrorText(
        'Unable to play the recording.',
      );
    }
  };

  // --------------------------------------------------
  // TRY AGAIN
  // --------------------------------------------------

  const handleTryAgain = () => {
    if (isRecording) {
      return;
    }

    player.pause();

    setRecordingUri(null);
    setErrorText(null);
  };

  // --------------------------------------------------
  // NEXT PROMPT
  // --------------------------------------------------

  const handleNext = async () => {
    // User must finish recording first
    if (!hasRecording || isRecording) {
      return;
    }

    try {
      player.pause();

      setRecordingUri(null);
      setErrorText(null);

      if (isLastPrompt) {
        setIsCompleted(true);

        await setAudioModeAsync({
          allowsRecording: false,
          playsInSilentMode: true,
        });

        return;
      }

      setCurrentIndex((prev) => prev + 1);
    } catch (error) {
      console.error('Next prompt error:', error);
    }
  };

  // --------------------------------------------------
  // PRACTICE AGAIN
  // --------------------------------------------------

  const handlePracticeAgain = async () => {
    try {
      if (isRecording) {
        await recorder.stop();
      }

      player.pause();

      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });

      setRecordingUri(null);
      setErrorText(null);
      setCurrentIndex(0);
      setIsCompleted(false);
    } catch (error) {
      console.error(
        'Practice again error:',
        error,
      );
    }
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* BACK */}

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

        {/* HEADER */}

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
                Speaking
              </Text>

              <Text style={styles.subtitle}>
                Record your answer, replay it, then
                move to the next prompt.
              </Text>
            </View>
          </View>
        </View>

        {/* PROGRESS */}

        <View style={styles.progressHeader}>
          <Text style={styles.progressText}>
            {isCompleted
              ? 'Practice complete'
              : `Prompt ${currentIndex + 1} / ${speakingPrompts.length}`}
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

        {/* COMPLETED */}

        {isCompleted ? (
          <View style={styles.completedCard}>
            <View style={styles.completedIcon}>
              <Check
                size={28}
                color={colors.primary}
              />
            </View>

            <Text style={styles.completedTitle}>
              Speaking practice complete!
            </Text>

            <Text style={styles.completedText}>
              You finished all{' '}
              {speakingPrompts.length} speaking
              prompts.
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
            {/* PROMPT */}

            <View style={styles.promptCard}>
              <Text style={styles.promptLabel}>
                SPEAKING PROMPT
              </Text>

              <Text style={styles.promptTitle}>
                {currentPrompt.title}
              </Text>

              <Text style={styles.promptText}>
                {currentPrompt.prompt}
              </Text>

              <View style={styles.hintBox}>
                <Text style={styles.hintLabel}>
                  Starter
                </Text>

                <Text style={styles.hintText}>
                  {currentPrompt.hint}
                </Text>
              </View>
            </View>

            {/* RECORDER */}

            <View style={styles.recorderCard}>
              <View
                style={[
                  styles.micCircle,
                  isRecording &&
                    styles.micCircleActive,
                ]}
              >
                <Mic
                  size={32}
                  color={
                    isRecording
                      ? colors.white
                      : colors.primary
                  }
                />
              </View>

              <Text style={styles.recorderStatus}>
                {isRecording
                  ? 'Recording...'
                  : hasRecording
                    ? 'Recording ready'
                    : 'Ready to record'}
              </Text>

              <Text style={styles.recorderTime}>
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

            {/* ACTIONS */}

            <View style={styles.actions}>
              {/* REPLAY */}

              <Pressable
                onPress={handleReplay}
                disabled={
                  !hasRecording || isRecording
                }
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
                    (!hasRecording ||
                      isRecording) &&
                      styles.disabledButtonText,
                  ]}
                >
                  {isPlaying
                    ? 'Pause replay'
                    : 'Replay'}
                </Text>
              </Pressable>

              {/* TRY AGAIN */}

              <Pressable
                onPress={handleTryAgain}
                disabled={
                  !hasRecording || isRecording
                }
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
                    (!hasRecording ||
                      isRecording) &&
                      styles.disabledButtonText,
                  ]}
                >
                  Try again
                </Text>
              </Pressable>
            </View>

            {/* NEXT */}

            <Pressable
              onPress={handleNext}
              disabled={!hasRecording || isRecording}
              style={({ pressed }) => [
                styles.nextButton,
                (!hasRecording || isRecording) &&
                  styles.nextButtonDisabled,
                pressed &&
                  hasRecording &&
                  !isRecording &&
                  styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.nextButtonText,
                  (!hasRecording || isRecording) &&
                    styles.nextButtonTextDisabled,
                ]}
              >
                {isLastPrompt
                  ? 'Finish practice'
                  : 'Next prompt'}
              </Text>

              <ArrowRight
                size={20}
                color={
                  hasRecording && !isRecording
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

// --------------------------------------------------
// STYLES
// --------------------------------------------------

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

  promptCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.card,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },

  promptLabel: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },

  promptTitle: {
    ...typography.subheading,
    color: colors.text,
    marginBottom: spacing.sm,
  },

  promptText: {
    ...typography.bodyMedium,
    color: colors.text,
    lineHeight: 24,
    marginBottom: spacing.md,
  },

  hintBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.small,
    padding: spacing.md,
  },

  hintLabel: {
    ...typography.small,
    color: colors.textSecondary,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },

  hintText: {
    ...typography.caption,
    color: colors.text,
  },

  recorderCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.md,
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

  recorderStatus: {
    ...typography.bodyMedium,
    color: colors.text,
    marginBottom: spacing.xs,
  },

  recorderTime: {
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