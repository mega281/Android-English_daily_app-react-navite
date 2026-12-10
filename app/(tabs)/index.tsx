import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
} from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';
import {
  BookOpen,
  Headphones,
  LogOut,
  Mic,
  Repeat2,
  ArrowRight,
  X,
} from 'lucide-react-native';

import { Screen } from '@/components/screen';
import { colors, radius, spacing, typography } from '@/constants/theme';

import { useVocabularyProgress } from '@/context/vocabulary-progress-context';
import { useAuth } from '@/context/auth-context';

const practiceItems = [
  {
    title: 'Vocabulary',
    description: 'Learn 10 new words today',
    badge: '10 words',
    icon: BookOpen,
  },
  {
    title: 'Listen & Repeat',
    description: 'Practice listening and pronunciation',
    badge: '5 min',
    icon: Headphones,
  },
];

const quickActions = [
  {
    title: 'Repeat',
    description: 'Practice sentences',
    icon: Repeat2,
  },
  {
    title: 'Speaking',
    description: 'Practice with AI',
    icon: Mic,
  },
];

export default function HomeScreen() {
  const { learnedCount, totalCount, progress } =
    useVocabularyProgress();
  const { user, signOut } = useAuth();
  const [isProfileVisible, setIsProfileVisible] = useState(false);

  const displayName = user?.name || 'English learner';
  const avatarInitial = displayName.charAt(0).toUpperCase();
  const displayRole = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : 'Member';

  const handleSignOut = async () => {
    setIsProfileVisible(false);
    await signOut();
    router.replace('/login');
  };

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.headerCopy}>
              <Text style={styles.greeting}>Good evening 👋</Text>
              <Text style={styles.title}>Ready to learn English?</Text>
            </View>

            <Pressable
              accessibilityLabel="Open profile"
              onPress={() => setIsProfileVisible(true)}
              style={({ pressed }) => [
                styles.avatarButton,
                pressed && styles.pressed,
              ]}
            >
              {user?.photo ? (
                <Image
                  source={{ uri: user.photo }}
                  style={styles.avatarImage}
                />
              ) : (
                <Text style={styles.avatarInitial}>{avatarInitial}</Text>
              )}
            </Pressable>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.continueCard,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.cardLabel}>CONTINUE LEARNING</Text>

          <Text style={styles.cardTitle}>Build your English every day</Text>

          <Text style={styles.cardDescription}>
            Keep your learning habit and make progress step by step.
          </Text>
          
          <Text style={styles.progressCount}>
            {learnedCount} / {totalCount} words learned
          </Text>


          <View style={styles.progressContainer}>
            <View style={styles.progressBackground}>
              <View
                style={[
                  styles.progress,
                  { width: `${progress * 100}%` },
                ]}
              />
            </View>

            <Text style={styles.progressText}>
              {Math.round(progress * 100)}%
            </Text>
          </View>

          <View style={styles.continueButton}>
            <Text style={styles.continueButtonText}>Continue</Text>
            <ArrowRight size={18} color={colors.primary} />
          </View>
        </Pressable>

        <Text style={styles.sectionTitle}>{"Today's practice"}</Text>

        {practiceItems.map((item) => {
          const Icon = item.icon;

          return (
            <Pressable
              key={item.title}
              style={({ pressed }) => [
                styles.practiceCard,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.practiceIcon}>
                <Icon size={22} color={colors.primary} />
              </View>

              <View style={styles.practiceContent}>
                <Text style={styles.practiceTitle}>{item.title}</Text>

                <Text style={styles.practiceDescription}>
                  {item.description}
                </Text>
              </View>

              <View style={styles.practiceBadge}>
                <Text style={styles.practiceBadgeText}>{item.badge}</Text>
              </View>
            </Pressable>
          );
        })}

        <Text style={styles.sectionTitle}>Quick practice</Text>

        <View style={styles.quickActions}>
          {quickActions.map((item) => {
            const Icon = item.icon;

            return (
              <Pressable
                key={item.title}
                style={({ pressed }) => [
                  styles.quickCard,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.quickIcon}>
                  <Icon size={22} color={colors.primary} />
                </View>

                <Text style={styles.quickTitle}>{item.title}</Text>

                <Text style={styles.quickDescription}>
                  {item.description}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.authDebugLink,
            pressed && styles.pressed,
          ]}
          onPress={() => router.push('/auth-debug')}
        >
          <Text style={styles.authDebugText}>
            Authentication debug
          </Text>
        </Pressable>

        <Modal
          animationType="fade"
          transparent
          visible={isProfileVisible}
          onRequestClose={() => setIsProfileVisible(false)}
        >
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setIsProfileVisible(false)}
          >
            <Pressable style={styles.profileCard} onPress={() => {}}>
              <View style={styles.profileHeader}>
                <Text style={styles.profileTitle}>Profile</Text>

                <Pressable
                  accessibilityLabel="Close profile"
                  onPress={() => setIsProfileVisible(false)}
                  style={styles.closeButton}
                >
                  <X size={20} color={colors.textSecondary} />
                </Pressable>
              </View>

              <View style={styles.profileIdentity}>
                {user?.photo ? (
                  <Image
                    source={{ uri: user.photo }}
                    style={styles.profileAvatar}
                  />
                ) : (
                  <View style={styles.profileAvatarFallback}>
                    <Text style={styles.profileAvatarText}>
                      {avatarInitial}
                    </Text>
                  </View>
                )}

                <View style={styles.profileDetails}>
                  <Text style={styles.profileName} numberOfLines={1}>
                    {displayName}
                  </Text>
                  <Text style={styles.profileEmail} numberOfLines={1}>
                    {user?.email || 'No email available'}
                  </Text>
                  <View style={styles.roleBadge}>
                    <Text style={styles.roleLabel}>ROLE</Text>
                    <Text style={styles.profileRole} numberOfLines={1}>
                      {displayRole}
                    </Text>
                  </View>
                </View>
              </View>

              <Pressable
                style={({ pressed }) => [
                  styles.logoutButton,
                  pressed && styles.pressed,
                ]}
                onPress={() => void handleSignOut()}
              >
                <LogOut size={18} color={colors.error} />
                <Text style={styles.logoutText}>Log out</Text>
              </Pressable>
            </Pressable>
          </Pressable>
        </Modal>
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
  progressCount: {
    ...typography.small,
    color: colors.white,
    opacity: 0.85,
    marginTop: spacing.sm,
  },
  header: {
    marginBottom: spacing.xl,
  },

  headerTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },

  headerCopy: {
    flex: 1,
  },

  avatarButton: {
    width: 44,
    height: 44,
    borderRadius: radius.round,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  avatarImage: {
    width: '100%',
    height: '100%',
  },

  avatarInitial: {
    ...typography.bodyMedium,
    color: colors.white,
  },

  greeting: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },

  title: {
    ...typography.heading,
    color: colors.text,
  },

  continueCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.card,
    padding: spacing.xl,
    marginBottom: spacing.xxl,
  },

  pressed: {
    opacity: 0.85,
  },

  cardLabel: {
    ...typography.small,
    color: colors.white,
    marginBottom: spacing.sm,
    opacity: 0.85,
    letterSpacing: 0.5,
  },

  cardTitle: {
    ...typography.subheading,
    color: colors.white,
    marginBottom: spacing.sm,
  },

  cardDescription: {
    ...typography.body,
    color: colors.white,
    opacity: 0.9,
    marginBottom: spacing.lg,
  },

  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },

  progressBackground: {
    flex: 1,
    height: 8,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.round,
    overflow: 'hidden',
  },

  progress: {
    width: '40%',
    height: '100%',
    backgroundColor: colors.white,
    borderRadius: radius.round,
  },

  progressText: {
    ...typography.small,
    color: colors.white,
    fontWeight: '600',
  },

  continueButton: {
    alignSelf: 'flex-start',
    backgroundColor: colors.white,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },

  continueButtonText: {
    ...typography.bodyMedium,
    color: colors.primary,
  },

  sectionTitle: {
    ...typography.subheading,
    color: colors.text,
    marginBottom: spacing.md,
  },

  practiceCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    marginBottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },

  practiceIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.small,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },

  practiceContent: {
    flex: 1,
    marginRight: spacing.md,
  },

  practiceTitle: {
    ...typography.bodyMedium,
    color: colors.text,
    marginBottom: spacing.xs,
  },

  practiceDescription: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  practiceBadge: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.small,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },

  practiceBadgeText: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '600',
  },

  quickActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },

  quickCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },

  quickIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.small,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },

  quickTitle: {
    ...typography.bodyMedium,
    color: colors.text,
    marginBottom: spacing.xs,
  },

  quickDescription: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  authDebugLink: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    marginTop: spacing.sm,
  },

  authDebugText: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  modalOverlay: {
    flex: 1,
    alignItems: 'flex-end',
    paddingTop: spacing.xxl + spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: 'rgba(32, 38, 36, 0.18)',
  },

  profileCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    shadowColor: colors.black,
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },

  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },

  profileTitle: {
    ...typography.subheading,
    color: colors.text,
  },

  closeButton: {
    padding: spacing.xs,
  },

  profileIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },

  profileAvatar: {
    width: 56,
    height: 56,
    borderRadius: radius.round,
  },

  profileAvatarFallback: {
    width: 56,
    height: 56,
    borderRadius: radius.round,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  profileAvatarText: {
    ...typography.heading,
    color: colors.primary,
  },

  profileDetails: {
    flex: 1,
  },

  profileName: {
    ...typography.bodyMedium,
    color: colors.text,
    marginBottom: spacing.xs,
  },

  profileEmail: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  profileRole: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '700',
  },

  roleBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.round,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    marginTop: spacing.xs,
  },

  roleLabel: {
    ...typography.small,
    color: colors.textSecondary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },

  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: radius.button,
    paddingVertical: spacing.md,
  },

  logoutText: {
    ...typography.bodyMedium,
    color: colors.error,
  },
});