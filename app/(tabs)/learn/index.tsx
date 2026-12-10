import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';

import { Screen } from '@/components/screen';
import {
  colors,
  radius,
  spacing,
  typography,
} from '@/constants/theme';
import { useVocabularyProgress } from '@/context/vocabulary-progress-context';
import { useTopicContent } from '@/context/topic-context';

export default function VocabularyScreen() {
  const { learnedCount, totalCount } = useVocabularyProgress();
  const { topics, topicsLoading, topicsError, reloadTopics } =
    useTopicContent();

  const renderTopic = ({ item }: { item: (typeof topics)[number] }) => {

    return (
      <Pressable
        style={({ pressed }) => [
          styles.topicCard,
          pressed && styles.topicCardPressed,
        ]}
        onPress={() =>
          router.push({
            pathname: '/learn/topic/[topicId]',
            params: { topicId: item.id },
          })
        }
      >
        <Text style={styles.topicTitle}>
          {item.title}
        </Text>

        <Text style={styles.topicCount}>
          {item.quantity} {item.quantity === 1 ? 'word' : 'words'}
        </Text>
      </Pressable>
    );
  };

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Vocabulary</Text>

        <Text style={styles.subtitle}>
          {learnedCount}/{totalCount} words learned
        </Text>
      </View>

      <FlatList
        data={topics}
        keyExtractor={(item) => item.id}
        renderItem={renderTopic}
        numColumns={2}
        columnWrapperStyle={styles.topicRow}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Pressable onPress={() => void reloadTopics()}>
            <Text style={styles.subtitle}>
              {topicsLoading
                ? 'Loading topics...'
                : topicsError ?? 'No topics found.'}
            </Text>
          </Pressable>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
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

  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },

  topicRow: {
    gap: spacing.md,
  },

  topicCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },

  topicCardPressed: {
    opacity: 0.85,
  },

  topicTitle: {
    ...typography.bodyMedium,
    color: colors.text,
    marginBottom: spacing.xs,
  },

  topicCount: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
