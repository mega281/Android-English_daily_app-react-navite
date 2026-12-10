import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';

import { Screen } from '@/components/screen';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';

export default function LoginScreen() {
  const { signInWithGoogle, isLoading, authError, isAuthenticated } =
    useAuth();

  // Đã đăng nhập mà vẫn vào /login → về Home (declarative redirect,
  // task section 8). Đang isLoading (đang sign-in) thì giữ nguyên UI.
  if (!isLoading && isAuthenticated) {
    return <Redirect href="/" />;
  }

  return (
    <Screen>
      <View style={styles.container}>
        <View style={styles.brand}>
          <Text style={styles.brandTitle}>English Daily</Text>

          <Text style={styles.tagline}>
            Learn English{'\n'}every day.
          </Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [
              styles.googleButton,
              pressed && styles.googleButtonPressed,
              isLoading && styles.googleButtonDisabled,
            ]}
            onPress={() => {
              void signInWithGoogle();
            }}
            disabled={isLoading}
          >
            <Ionicons
              name="logo-google"
              size={20}
              color={colors.white}
            />

            <Text style={styles.googleButtonText}>
              {isLoading
                ? 'Signing in...'
                : 'Continue with Google'}
            </Text>
          </Pressable>

          {authError ? (
            <Text style={styles.errorText}>{authError}</Text>
          ) : null}

          <Pressable
            style={styles.debugLink}
            onPress={() => router.push('/auth-debug')}
          >
            <Text style={styles.debugLinkText}>
              Open authentication debug
            </Text>
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },

  brand: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },

  brandTitle: {
    ...typography.display,
    color: colors.primary,
    marginBottom: spacing.md,
  },

  tagline: {
    ...typography.heading,
    color: colors.text,
    textAlign: 'center',
  },

  actions: {
    alignItems: 'stretch',
  },

  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.button,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },

  googleButtonPressed: {
    opacity: 0.9,
  },

  googleButtonDisabled: {
    opacity: 0.6,
  },

  googleButtonText: {
    ...typography.bodyMedium,
    color: colors.white,
  },

  errorText: {
    ...typography.small,
    color: colors.error,
    textAlign: 'center',
    marginTop: spacing.md,
  },

  debugLink: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    marginTop: spacing.lg,
  },

  debugLinkText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
