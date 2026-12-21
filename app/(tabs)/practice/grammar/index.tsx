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
// import { grammarData, type Grammar } from '@/data/grammar';
import { useGrammar } from '@/context/grammar-context';
import { useGrammarProgress } from '@/context/grammar-progress-context';

export default function GrammarListScreen() {
  const { grammars, isLoading, error } = useGrammar();
  const { isLearned, learnedCount } = useGrammarProgress();
  // console.log(grammars)
  // console.log('////////////////')
  const renderGrammar = ({ item }: { item: (typeof grammars)[number] }) => {
    const learned = isLearned(item.id);

    return (
      <Pressable
        style={({ pressed }) => [
          styles.grammarCard,
          pressed && styles.cardPressed,
        ]}
        onPress={() =>
          router.push({
            pathname: '/practice/grammar/[id]',
            params: { id: item.id },
          })
        }
      >
        <View style={styles.grammarInfo}>
          <View style={styles.titleRow}>
            <Text style={styles.grammarTitle}>
              {item.title}
            </Text>

            <View style={styles.levelBadge}>
              <Text style={styles.levelText}>
                {item.level}
              </Text>
            </View>
          </View>

          <Text
            style={styles.grammarDescription}
            numberOfLines={2}
          >
            {item.explanation}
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

        <Text style={styles.title}>Grammar</Text>

        <Text style={styles.subtitle}>
          {learnedCount}/{grammars.length} structures learned
        </Text>
      </View>

      <FlatList
        data={grammars}
        keyExtractor={(item) => item.id}
        renderItem={renderGrammar}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {isLoading ? 'Loading grammar lessons...' : error || 'No grammar lessons yet.'}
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

  grammarCard: {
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

  grammarInfo: {
    flex: 1,
    marginRight: spacing.md,
  },

  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },

  grammarTitle: {
    ...typography.bodyMedium,
    color: colors.text,
  },

  levelBadge: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.small,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },

  levelText: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '600',
  },

  grammarDescription: {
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