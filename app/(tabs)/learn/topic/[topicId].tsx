import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useEffect } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Check } from 'lucide-react-native';

import { Screen } from '@/components/screen';
import {
  colors,
  radius,
  spacing,
  typography,
} from '@/constants/theme';
import type { Vocabulary } from '@/services/vocabulary-API';
import { sortLearnedLast } from '@/context/vocabulary-context';
import { useVocabularyProgress } from '@/context/vocabulary-progress-context';
import { useTopicContent } from '@/context/topic-context';

export default function TopicVocabularyScreen() {
  const { topicId } =
    useLocalSearchParams<{ topicId: string }>();

  const { isLearned, learnedVocabularyIds } = useVocabularyProgress();
  const {
    topics,
    loadTopicContent,
    loadMoreTopicContent,
    vocabularyByTopic,
    vocabularyPageByTopic,
    vocabularyLoading,
    vocabularyLoadingMore,
    vocabularyError,
  } = useTopicContent();

  const topic = topics.find((item) => item.id === topicId);
  const hasMoreWords = topic
  ? vocabularyPageByTopic[topic.id]?.hasMore ?? false
  : false;
  const totalWords = topic
    ? vocabularyPageByTopic[topic.id]?.total ?? (vocabularyByTopic[topic.id] ?? []).length
    : 0;

  useEffect(() => {
    if (topicId) {
      void loadTopicContent(topicId);
    }
  }, [topicId, loadTopicContent]);

  if (!topic) {
    return (
      <Screen>
        <View style={styles.notFound}>
          <Text style={styles.notFoundTitle}>
            Topic not found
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

  // Lọc theo groups + đẩy từ đã học xuống cuối (thứ tự ổn định).
  const vocabularyList: Vocabulary[] = sortLearnedLast<Vocabulary>(
    vocabularyByTopic[topic.id] ?? [],
    learnedVocabularyIds,
  );

  const renderWord = ({ item }: { item: Vocabulary }) => {
    const learned = isLearned(item.id);

    return (
      <Pressable
        style={({ pressed }) => [
          styles.wordCard,
          pressed && styles.wordCardPressed,
        ]}
        onPress={() =>
          router.push({
            pathname: '/learn/[id]',
            params: { id: item.id, topic: topic.id },
          })
        }
      >
        <View style={styles.wordInfo}>
          <Text style={styles.word}>
            {item.word}
          </Text>

          <Text style={styles.wordMeaning}>
            {item.meaning}
          </Text>
        </View>

        {learned && (
          <View style={styles.learnedBadge}>
            <Check size={14} color={colors.success} />

            <Text style={styles.learnedText}>
              Learned
            </Text>
          </View>
        )}
      </Pressable>
    );
  };

  return (
    <Screen>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.back}
        >
          <ArrowLeft size={22} color={colors.text} />

          <Text style={styles.backText}>
            Vocabulary
          </Text>
        </Pressable>

        <Text style={styles.title}>
          {topic.title}
        </Text>

        <Text style={styles.subtitle}>
          {totalWords}{' '}
          {totalWords === 1 ? 'word' : 'words'}
        </Text>
      </View>

      <FlatList
        data={vocabularyList}
        keyExtractor={(item) => item.id}
        renderItem={renderWord}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        onEndReached={() => {
          if (hasMoreWords) void loadMoreTopicContent(topic.id);
        }}
        onEndReachedThreshold={0.4}
        ListFooterComponent={
          vocabularyLoadingMore
            ? <Text style={styles.emptyText}>Loading more words...</Text>
            : null
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {vocabularyLoading
              ? 'Loading vocabulary...'
              : vocabularyError ?? 'No vocabulary in this topic yet.'}
          </Text>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },

  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    marginBottom: spacing.md,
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

  title: {
    ...typography.heading,
    color: colors.text,
    marginBottom: spacing.xs,
  },

  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
  },

  wordCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },

  wordCardPressed: {
    opacity: 0.85,
  },

  wordInfo: {
    flex: 1,
    marginRight: spacing.md,
  },

  word: {
    ...typography.bodyMedium,
    color: colors.text,
    marginBottom: spacing.xs,
  },

  wordMeaning: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  learnedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.round,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },

  learnedText: {
    ...typography.caption,
    color: colors.success,
    fontWeight: '600',
  },

  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: spacing.xxl,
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