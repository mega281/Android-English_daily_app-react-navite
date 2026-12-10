import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import * as Speech from 'expo-speech';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Volume2,
} from 'lucide-react-native';

import { Screen } from '@/components/screen';
import { colors, radius, spacing, typography } from '@/constants/theme';
// import { grammarData } from '@/data/grammar';
// import { sentences } from '@/data/sentence';
import { useSentenceProgress } from '@/context/sentence-progress-context';
import { useVocabulary } from '@/context/vocabulary-context';
import { useGrammar } from '@/context/grammar-context';
import { useSentence } from '@/context/sentence-context';
import {
  API_SENTENCE,
  type SentenceDetail,
} from '@/services/sentence-API';

export default function SentenceDetailScreen() {
  const { sentences } = useSentence();
  const { grammars } = useGrammar();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [sentence, setSentence] = useState<SentenceDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isLearned, markAsLearned } = useSentenceProgress();
  const { vocabularies } = useVocabulary();

  useEffect(() => {
    let cancelled = false;

    const loadSentence = async () => {
      if (!id) {
        setSentence(null);
        setError('Sentence not found');
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const data = await API_SENTENCE.GET(id);
        console.log('get detail sentence: ', data)
        if (!cancelled) {
          setSentence(data);
        }
      } catch (loadError) {
        if (!cancelled) {
          setSentence(null);
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Unable to load sentence.',
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadSentence();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Relationship: resolve theo id và BỎ reference không tồn tại
  // (an toàn — không crash, không render chip chết — task section 11).
  const relatedVocabulary = sentence
    ? sentence.vocabularyIds
        .map((vocabId) =>
          vocabularies.find((item) => item.id === vocabId),
        )
        .filter((item) => item !== undefined)
    : [];

  const relatedGrammar = sentence
    ? sentence.grammarIds
        .map((grammarId) =>
          grammars.find((item) => item.id === grammarId),
        )
        .filter((item) => item !== undefined)
    : [];

  // Previous/Next di chuyển theo thứ tự gốc của sentences — ổn định
  // khi mark as learned (cùng pattern với Vocabulary/Grammar detail).
  const currentIndex = sentences.findIndex(
    (item) => item.id === sentence?.id
  );

  const previousSentence =
    currentIndex > 0 ? sentences[currentIndex - 1] : null;

  const nextSentence =
    currentIndex >= 0 && currentIndex < sentences.length - 1
      ? sentences[currentIndex + 1]
      : null;

  // Stop audio khi rời khỏi màn hình.
  useEffect(() => {
    return () => {
      Speech.stop();
    };
  }, []);

  if (isLoading || !sentence) {
    return (
      <Screen>
        <View style={styles.notFound}>
          <Text style={styles.notFoundTitle}>
            {isLoading ? 'Loading sentence...' : error || 'Sentence not found'}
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

  const learned = isLearned(sentence.id);

  const speakSentence = () => {
    Speech.stop();
    Speech.speak(sentence.sentence, {
      language: 'en-US',
      rate: 0.9,
    });
  };

  const navigateToSentence = (targetId: string) => {
    router.replace({
      pathname: '/practice/sentence/[id]',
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

          <Text style={styles.backText}>Practice</Text>
        </Pressable>

        <View style={styles.header}>
          <View style={styles.levelBadge}>
            <Text style={styles.levelText}>{sentence.level}</Text>
          </View>

          <View style={styles.sentenceCard}>
            <Text style={styles.sentenceText}>
              {sentence.sentence}
            </Text>

            <Pressable
              style={styles.audioButton}
              hitSlop={8}
              onPress={speakSentence}
            >
              <Volume2 size={18} color={colors.primary} />

              <Text style={styles.audioText}>Pronounce</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.prevNextRow}>
          <Pressable
            style={[
              styles.prevNextButton,
              !previousSentence && styles.prevNextDisabled,
            ]}
            onPress={() =>
              previousSentence &&
              navigateToSentence(previousSentence.id)
            }
            disabled={!previousSentence}
          >
            <ChevronLeft
              size={18}
              color={
                previousSentence
                  ? colors.text
                  : colors.textDisabled
              }
            />

            <Text
              style={[
                styles.prevNextText,
                !previousSentence && styles.prevNextTextDisabled,
              ]}
            >
              Previous
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.prevNextButton,
              !nextSentence && styles.prevNextDisabled,
            ]}
            onPress={() =>
              nextSentence && navigateToSentence(nextSentence.id)
            }
            disabled={!nextSentence}
          >
            <Text
              style={[
                styles.prevNextText,
                !nextSentence && styles.prevNextTextDisabled,
              ]}
            >
              Next
            </Text>

            <ChevronRight
              size={18}
              color={
                nextSentence ? colors.text : colors.textDisabled
              }
            />
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Meaning</Text>

          <View style={styles.meaningCard}>
            <Text style={styles.meaningText}>
              {sentence.meaning}
            </Text>
          </View>
        </View>

        {relatedVocabulary.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Vocabulary</Text>

            <View style={styles.chips}>
              {relatedVocabulary.map((item) => (
                <Pressable
                  key={item.id}
                  style={styles.chip}
                  onPress={() =>
                    router.push({
                      pathname: '/learn/[id]',
                      params: { id: item.id },
                    })
                  }
                >
                  <Text style={styles.chipText}>
                    {item.word}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {relatedGrammar.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Grammar</Text>

            <View style={styles.chips}>
              {relatedGrammar.map((item) => (
                <Pressable
                  key={item.id}
                  style={styles.chip}
                  onPress={() =>
                    router.push({
                      pathname: '/practice/grammar/[id]',
                      params: { id: item.id },
                    })
                  }
                >
                  <Text style={styles.chipText}>
                    {item.structure}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        <Pressable
          style={[styles.learnButton, learned && styles.learnedButton]}
          onPress={() => markAsLearned(sentence.id)}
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
    marginBottom: spacing.xl,
  },

  levelBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryLight,
    borderRadius: radius.small,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginBottom: spacing.md,
  },

  levelText: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '600',
  },

  sentenceCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },

  sentenceText: {
    ...typography.subheading,
    color: colors.text,
    marginBottom: spacing.md,
  },

  audioButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.round,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },

  audioText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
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

  meaningCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },

  meaningText: {
    ...typography.body,
    color: colors.text,
  },

  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },

  chip: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.round,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },

  chipText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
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