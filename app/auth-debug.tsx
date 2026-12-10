import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';

import { Screen } from '@/components/screen';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';

// Chỉ hiển thị token đã mask theo mặc định (task section 8/9).
function maskToken(value: string) {
  if (value.length <= 14) {
    return '••••••••••••';
  }

  return `${value.slice(0, 10)}...${value.slice(-4)}`;
}

function DebugRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>

      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

export default function AuthDebugScreen() {
  const { user, token, isAuthenticated, signOut } = useAuth();

  const [showToken, setShowToken] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyToken = async () => {
    if (!token) {
      return;
    }

    await Clipboard.setStringAsync(token);

    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleSignOut = async () => {
    await signOut();

    router.replace('/login');
  };

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Pressable style={styles.back} onPress={() => router.back()}>
          <ArrowLeft size={22} color={colors.text} />

          <Text style={styles.backText}>Back</Text>
        </Pressable>

        <Text style={styles.title}>Authentication Debug</Text>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>STATUS</Text>

          <Text
            style={[
              styles.statusValue,
              {
                color: isAuthenticated
                  ? colors.success
                  : colors.textSecondary,
              },
            ]}
          >
            {isAuthenticated ? 'Authenticated' : 'Not authenticated'}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>USER</Text>

          {user ? (
            <>
              <DebugRow label="Name" value={user.name ?? '—'} />

              <DebugRow label="Email" value={user.email ?? '—'} />

              <DebugRow
                label="Google user ID"
                value={user.id ?? '—'}
              />
            </>
          ) : (
            <Text style={styles.emptyText}>
              Sign in to see user information.
            </Text>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>TOKEN</Text>

          {token ? (
            <>
              <Text style={styles.tokenText} selectable={showToken}>
                {showToken ? token : maskToken(token)}
              </Text>

              <View style={styles.tokenActions}>
                <Pressable
                  style={styles.secondaryButton}
                  onPress={() => setShowToken((visible) => !visible)}
                >
                  <Text style={styles.secondaryButtonText}>
                    {showToken ? 'Hide token' : 'Show token'}
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.secondaryButton}
                  onPress={handleCopyToken}
                >
                  <Text style={styles.secondaryButtonText}>
                    {copied ? 'Copied ✓' : 'Copy token'}
                  </Text>
                </Pressable>
              </View>

              <Text style={styles.tokenMeta}>Token type: Access Token</Text>
            </>
          ) : (
            <Text style={styles.emptyText}>
              {isAuthenticated
                ? 'No idToken returned. Check EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID in your .env file (restart Metro after changing it: npx expo start -c).'
                : 'No token yet. Sign in with Google first.'}
            </Text>
          )}
        </View>

        <Pressable
          style={[
            styles.signOutButton,
            !isAuthenticated && styles.signOutDisabled,
          ]}
          onPress={handleSignOut}
          disabled={!isAuthenticated}
        >
          <Text style={styles.signOutText}>Sign Out</Text>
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

  title: {
    ...typography.heading,
    color: colors.text,
    marginBottom: spacing.lg,
  },

  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },

  cardLabel: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },

  statusValue: {
    ...typography.bodyMedium,
    color: colors.text,
  },

  row: {
    marginBottom: spacing.sm,
  },

  rowLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },

  rowValue: {
    ...typography.body,
    color: colors.text,
  },

  emptyText: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  tokenText: {
    ...typography.caption,
    color: colors.text,
    marginBottom: spacing.md,
  },

  tokenActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },

  secondaryButton: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },

  secondaryButtonText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },

  tokenMeta: {
    ...typography.caption,
    color: colors.textSecondary,
  },

  signOutButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.button,
    borderWidth: 1,
    borderColor: colors.error,
    paddingVertical: spacing.md,
    marginTop: spacing.lg,
  },

  signOutDisabled: {
    opacity: 0.5,
  },

  signOutText: {
    ...typography.bodyMedium,
    color: colors.error,
  },
});