import { Stack, router, useLocalSearchParams } from 'expo-router';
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
  ChevronLeft,
  ChevronRight,
  Volume2,
} from 'lucide-react-native';

import { Screen } from '@/components/screen';
import {
  colors,
  radius,
  spacing,
  typography,
} from '@/constants/theme';
import type { Vocabulary } from '@/services/vocabulary-API';

import { useVocabularyProgress } from '@/context/vocabulary-progress-context';
import { useTopicContent } from '@/context/topic-context';
import { API_VOCABULARY } from '@/services/vocabulary-API';

export default function VocabularyDetailScreen() {
  const { id, topic: topicId } = useLocalSearchParams<{
    id: string;
    topic?: string;
  }>();

  const [vocabulary, setVocabulary] = useState<Vocabulary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLoadingNext, setIsLoadingNext] = useState(false);

  const { isLearned, markAsLearned } = useVocabularyProgress();
  const {
    topics,
    loadTopicContent,
    loadMoreTopicContent,
    vocabularyByTopic,
    vocabularyPageByTopic,
    vocabularyLoadingMore,
    vocabularyError,
  } = useTopicContent();

  // Topic context: Previous/Next di chuyển trong phạm vi topic hiện tại,
  // theo THỨ TỰ GỐC của dataset (không áp learned sorting) để việc
  // mark as learned không đẩy từ hiện tại xuống cuối và chặn Next.
  // Learned sorting chỉ áp dụng ở màn danh sách topic (hiển thị).
  const topic = topics.find((item) => item.id === topicId);

  const topicVocabulary = topicId
    ? vocabularyByTopic[topicId] ?? []
    : [];

  const currentIndex = topicVocabulary.findIndex(
    (item) => item.id === vocabulary?.id
  );

  const previousVocabulary =
    currentIndex > 0 ? topicVocabulary[currentIndex - 1] : null;

  const nextVocabulary =
    currentIndex >= 0 &&
    currentIndex < topicVocabulary.length - 1
      ? topicVocabulary[currentIndex + 1]
      : null;
  const hasMoreTopicWords = topicId
    ? vocabularyPageByTopic[topicId]?.hasMore ?? false
    : false;
  const canLoadNextPage = currentIndex === topicVocabulary.length - 1
    && hasMoreTopicWords;

  useEffect(() => {
    let cancelled = false;

    const loadVocabulary = async () => {
      if (!id) {
        setVocabulary(null);
        setError('Word not found');
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const data = await API_VOCABULARY.GET(id);
        if (!cancelled) {
          setVocabulary(data);
        }
      } catch (loadError) {
        if (!cancelled) {
          setVocabulary(null);
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Unable to load vocabulary.',
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadVocabulary();

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (topicId && topic) {
      void loadTopicContent(topicId);
    }
  }, [topicId, topic, loadTopicContent]);

  // Stop audio pronunciation when leaving the screen
  useEffect(() => {
    return () => {
      Speech.stop();
    };
  }, []);

  if (isLoading || !vocabulary) {
    return (
      <Screen>
        <View style={styles.notFound}>
          <Text style={styles.notFoundTitle}>
            {isLoading ? 'Loading word...' : error ?? 'Word not found'}
          </Text>

          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Text style={styles.backButtonText}>
              Go back
            </Text>
          </Pressable>
        </View>
      </Screen>
    );
  }
  const learned = isLearned(vocabulary.id);

  const speakWord = () => {
    Speech.stop();
    Speech.speak(vocabulary.word, {
      language: 'en-US',
      rate: 0.9,
    });
  };

  const navigateToVocabulary = (target: Vocabulary) => {
    if (!topic) {
      return;
    }

    router.replace({
      pathname: '/learn/[id]',
      params: { id: target.id, topic: topic.id },
    });
  };

  const navigateToNextVocabulary = async () => {
    if (nextVocabulary) {
      navigateToVocabulary(nextVocabulary);
      return;
    }
    if (!topic || !canLoadNextPage || isLoadingNext || vocabularyLoadingMore) {
      return;
    }
    setIsLoadingNext(true);
    try {
      const nextPage = await loadMoreTopicContent(topic.id);
      if (nextPage[0]) {
        navigateToVocabulary(nextPage[0]);
      }
    } finally {
      setIsLoadingNext(false);
    }
  };

  return (
    <Screen>
      <Stack.Screen
        options={{
          headerShown: false,
        }}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          onPress={() => router.back()}
          style={styles.back}
        >
          <ArrowLeft
            size={22}
            color={colors.text}
          />

          <Text style={styles.backText}>
            {topic ? topic.title : 'Vocabulary'}
          </Text>
        </Pressable>

        <View style={styles.header}>
          <View style={styles.levelBadge}>
            <Text style={styles.levelText}>
              {vocabulary.level}
            </Text>
          </View>

          <Text style={styles.word}>
            {vocabulary.word}
          </Text>

          {vocabulary.pronunciation && (
            <View style={styles.pronunciationRow}>
              <Text style={styles.pronunciation}>
                {vocabulary.pronunciation}
              </Text>

              <Pressable
                onPress={speakWord}
                style={styles.audioButton}
                hitSlop={8}
              >
                <Volume2 size={18} color={colors.primary} />
              </Pressable>
            </View>
          )}

          {vocabulary.partOfSpeech && (
            <View style={styles.partOfSpeechBadge}>
              <Text style={styles.partOfSpeechText}>
                {vocabulary.partOfSpeech.toUpperCase()}
              </Text>
            </View>
          )}
        </View>

        {topic && (
          <View style={styles.prevNextRow}>
            <Pressable
              style={[
                styles.prevNextButton,
                !previousVocabulary && styles.prevNextDisabled,
              ]}
              onPress={() =>
                previousVocabulary &&
                navigateToVocabulary(previousVocabulary)
              }
              disabled={!previousVocabulary}
            >
              <ChevronLeft
                size={18}
                color={
                  previousVocabulary
                    ? colors.text
                    : colors.textDisabled
                }
              />

              <Text
                style={[
                  styles.prevNextText,
                  !previousVocabulary &&
                    styles.prevNextTextDisabled,
                ]}
              >
                Previous
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.prevNextButton,
                !(nextVocabulary || canLoadNextPage || isLoadingNext || vocabularyLoadingMore)
                  && styles.prevNextDisabled,
              ]}
              onPress={() => void navigateToNextVocabulary()}
              disabled={
                !(nextVocabulary || canLoadNextPage)
                  || isLoadingNext
                  || vocabularyLoadingMore
              }
            >
              <Text
                style={[
                  styles.prevNextText,
                  !(nextVocabulary || canLoadNextPage) && styles.prevNextTextDisabled,
                ]}
              >
                {isLoadingNext || vocabularyLoadingMore ? 'Loading...' : 'Next'}
              </Text>

              <ChevronRight
                size={18}
                color={
                  nextVocabulary ? colors.text : colors.textDisabled
                }
              />
            </Pressable>
          </View>
        )}
        {topic && vocabularyError && (
          <Text style={styles.navigationError}>{vocabularyError}</Text>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Meaning
          </Text>

          <Text style={styles.meaning}>
            {vocabulary.meaning}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Examples
          </Text>

          <View style={styles.exampleCard}>
            {vocabulary.examples.map((example) => (
              <Text
                key={example}
                style={styles.example}
              >
                {example}
              </Text>
            ))}
          </View>
        </View>

        {vocabulary.synonyms.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Synonyms
            </Text>

            <View style={styles.tags}>
              {vocabulary.synonyms.map((synonym) => {
                const target = topicVocabulary.find(
                  (item) =>
                    item.word.toLowerCase() ===
                    synonym.toLowerCase(),
                );

                if (target) {
                  return (
                    <Pressable
                      key={synonym}
                      style={styles.tag}
                      onPress={() =>
                        router.push(`/learn/${target.id}`)
                      }
                    >
                      <Text style={styles.tagText}>
                        {synonym}
                      </Text>
                    </Pressable>
                  );
                }

                return (
                  <View key={synonym} style={styles.tag}>
                    <Text style={styles.tagText}>
                      {synonym}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {vocabulary.wordForms.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Word Forms
            </Text>

            <View style={styles.wordFamilyCard}>
              {vocabulary.wordForms.map((form) => (
                <View
                  key={`${form.word}-${form.partOfSpeech}`}
                  style={styles.familyRow}
                >
                  <Text style={styles.familyLabel}>
                    {form.partOfSpeech.toUpperCase()}
                  </Text>

                  <View style={styles.familyInfo}>
                    <Text style={styles.familyWord}>
                      {form.word}
                    </Text>

                    {form.meaning && (
                      <Text style={styles.familyMeaning}>
                        {form.meaning}
                      </Text>
                    )}
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        <Pressable
        style={[
            styles.learnButton,
            learned && styles.learnedButton,
        ]}
        onPress={() => markAsLearned(vocabulary.id)}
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

  learnedButton: {
    backgroundColor: colors.success,
  },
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
    marginBottom: spacing.xxl,
  },

  levelBadge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.round,
    marginBottom: spacing.md,
  },

  levelText: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '600',
  },

  word: {
    ...typography.display,
    color: colors.text,
    marginBottom: spacing.xs,
  },

  pronunciation: {
    ...typography.body,
    color: colors.textSecondary,
  },

  pronunciationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },

  audioButton: {
    width: 32,
    height: 32,
    borderRadius: radius.round,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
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

  navigationError: {
    ...typography.caption,
    color: colors.error,
    marginBottom: spacing.md,
  },

  partOfSpeechBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.round,
  },

  partOfSpeechText: {
    ...typography.small,
    color: colors.white,
    fontWeight: '600',
  },

  section: {
    marginBottom: spacing.xl,
  },

  sectionTitle: {
    ...typography.subheading,
    color: colors.text,
    marginBottom: spacing.sm,
  },

  meaning: {
    ...typography.body,
    color: colors.text,
  },

  exampleCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },

  example: {
    ...typography.body,
    color: colors.text,
    marginBottom: spacing.sm,
  },

  wordFamilyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },

  familyRow: {
    flexDirection: 'row',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  familyLabel: {
    width: 85,
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },

  familyInfo: {
    flex: 1,
  },

  familyWord: {
    ...typography.bodyMedium,
    color: colors.text,
    marginBottom: 2,
  },

  familyMeaning: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },

  tag: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.small,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },

  tagText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '500',
  },

  learnButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.sm,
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