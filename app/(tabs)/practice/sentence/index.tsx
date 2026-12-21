import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, Check } from 'lucide-react-native';

import { Screen } from '@/components/screen';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useSentence } from '@/context/sentence-context';
import { useSentenceProgress } from '@/context/sentence-progress-context';

export default function SentenceListScreen() {
  const { sentences, isLoading, error } = useSentence();
  const { isLearned, learnedCount } = useSentenceProgress();

  const renderSentence = ({ item }: { item: (typeof sentences)[number] }) => {
    const learned = isLearned(item.id);

    return (
      <Pressable
        style={({ pressed }) => [
          styles.sentenceCard,
          pressed && styles.cardPressed,
        ]}
        onPress={() =>
          router.push({
            pathname: '/practice/sentence/[id]',
            params: { id: item.id },
          })
        }
      >
        <View style={styles.sentenceInfo}>
          <Text style={styles.sentenceText}>
            {item.sentence}
          </Text>

          <Text style={styles.sentenceMeaning}>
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
        <Pressable style={styles.back} onPress={() => router.back()}>
          <ArrowLeft size={22} color={colors.text} />

          <Text style={styles.backText}>Practice</Text>
        </Pressable>

        <Text style={styles.title}>Sentences</Text>

        <Text style={styles.subtitle}>
          {learnedCount}/{sentences.length} sentences learned
        </Text>
      </View>

      <FlatList
        data={sentences}
        keyExtractor={(item) => item.id}
        renderItem={renderSentence}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {isLoading ? 'Loading sentences...' : error || 'No sentences yet.'}
          </Text>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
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

  content: {
    padding: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },

  sentenceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },

  cardPressed: {
    opacity: 0.85,
  },

  sentenceInfo: {
    flex: 1,
    marginRight: spacing.md,
  },

  sentenceText: {
    ...typography.bodyMedium,
    color: colors.text,
    marginBottom: spacing.xs,
  },

  sentenceMeaning: {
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
});