import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import type { ConfigureParams } from '@react-native-google-signin/google-signin';

import { APIError } from '@/services';
import { API_AUTH, type Progress } from '@/services/auth-API';

import { secureStore } from '@/utils';

// Google OAuth client IDs — đọc thẳng từ .env (BẮT BUỘC prefix EXPO_PUBLIC_,
// thiếu prefix sẽ là undefined lúc runtime). Đổi giá trị xong restart Metro:
// npx expo start -c. Danh sách key tham chiếu: .env.example.
const GOOGLE_ANDROID_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID;
const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

// ============================================================================
// Auth context — Google authentication (frontend only, chưa gọi backend).
// Token hiện tại là Google idToken (JWT) — chỉ dùng để debug.
//
// QUAN TRỌNG: GoogleSignin import LAZY (dynamic import) bên trong hàm —
// native module gọi TurboModuleRegistry.getEnforcing ngay ở module scope,
// import tĩnh trong Expo Go sẽ crash app. Type chỉ dùng `import type`.
// ============================================================================

export type AuthUser = {
  id?: string;
  name?: string;
  email?: string;
  photo?: string;
  role?: string;
};

type AuthContextType = {
  user: AuthUser | null;
  progress: Progress | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  authError: string | null;
  refreshSession: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

function buildConfigureOptions(): ConfigureParams {
  const options: ConfigureParams = {};

  if (GOOGLE_WEB_CLIENT_ID) {
    options.scopes = ['email', 'profile'];
    options.webClientId = GOOGLE_WEB_CLIENT_ID;
  }

  return options;
}

// Trả về chuỗi rỗng khi user cancel — caller không hiển thị error.
function getAuthErrorMessage(
  error: unknown,
  stage: 'google' | 'backend'
): string {
  let errorCode = '';
  let errorMessage = '';

  if (typeof error === 'object' && error !== null) {
    if ('code' in error && typeof error.code === 'string') {
      errorCode = error.code;
    }

    if ('message' in error && typeof error.message === 'string') {
      errorMessage = error.message;
    }
  }

  if (errorCode === 'SIGN_IN_CANCELLED') {
    return '';
  }

  if (errorCode === 'PLAY_SERVICES_NOT_AVAILABLE') {
    return 'Google Play Services is not available on this device.';
  }

  if (/timeout|timed out/i.test(errorMessage)) {
    if (stage === 'backend') {
      return `Unable to reach the backend at ${process.env.EXPO_PUBLIC_URL_BACKEND}. The request timed out.`;
    }

    return 'The sign-in request timed out. Please check your connection and try again.';
  }

  if (/network/i.test(errorCode) || /network/i.test(errorMessage)) {
    if (stage === 'backend') {
      return `Unable to reach the backend at ${process.env.EXPO_PUBLIC_URL_BACKEND}. Check that your phone is on the same Wi-Fi network and the backend is running.`;
    }

    return 'Unable to connect to Google. Please check your internet connection and try again.';
  }

  if (error instanceof APIError && error.message) {
    return error.message;
  }

  if (errorCode) {
    return 'Google sign-in failed. Please try again.';
  }

  return 'Unable to connect to Google. Please try again.';
}

async function clearStoredSession() {
  await Promise.all([
    secureStore.deleteItemAsync('googleIdToken'),
    secureStore.deleteItemAsync('accessToken'),
    secureStore.deleteItemAsync('refreshToken'),
  ]);
}

















export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const applyUser = useCallback((currentUser: Awaited<ReturnType<typeof API_AUTH.me>>['user']) => {
    setUser({
      id: currentUser.id,
      name: currentUser.name ?? undefined,
      email: currentUser.email,
      photo: currentUser.avatar ?? undefined,
      role: currentUser.role,
    });
  }, []);

  const applySession = useCallback((session: Awaited<ReturnType<typeof API_AUTH.me>>) => {
    applyUser(session.user);
    setProgress(session.progress);
  }, [applyUser]);

  const refreshSession = useCallback(async () => {
    const currentSession = await API_AUTH.me();
    applySession(currentSession);
  }, [applySession]);

  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      try {
        const [accessToken, refreshToken] = await Promise.all([
          secureStore.getItemAsync('accessToken'),
          secureStore.getItemAsync('refreshToken'),
        ]);
        // 
        // console.log('access Token in SECURE STORE: ', accessToken)
        // console.log('refresh Token SECURE STORE: ', refreshToken)
        if (!accessToken && !refreshToken) {
          console.log('ko có access và refresh')
          return;
        }

        if (accessToken) {
          try {
            const currentUser = await API_AUTH.me();
            if (isMounted) {
              setToken(accessToken);
              applySession(currentUser);
            }

            return;
          } catch (error) {
            if (!(error instanceof APIError)) {
              console.log('error: ', error)
              throw error;
            }

            if (
              error.code === 'AUTH_ACCESS_TOKEN_INVALID' ||
              error.code === 'AUTH_ACCESS_TOKEN_REQUIRED'
            ) {
              await clearStoredSession();
              return;
            }

            if (error.code !== 'AUTH_ACCESS_TOKEN_EXPIRED') {
              throw error;
            }
          }
        }

        if (!refreshToken) {
          await clearStoredSession();
          return;
        }

        try {
          const renewed = await API_AUTH.renewAccessToken(refreshToken);
          const currentUser = await API_AUTH.me(); 
          if (isMounted) {
            setToken(renewed.accessToken);
            applySession(currentUser);
          }
        } catch (error){ 
          console.log('refresh token hết hạn nên quay về login: ', error)
          await clearStoredSession();
          if (isMounted) {
            setUser(null);
            setProgress(null);
            setToken(null);
          }
          return;
        } 
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Session restore failed';
        console.warn('Session restore failed:', message);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void restoreSession(); 

    return () => {
      isMounted = false;
    };
  }, [applySession]);

  const signInWithGoogle = useCallback(async () => {


    // const currentUser = await API_AUTH.me();



    setAuthError(null);

    // Web: implementation web của thư viện là sponsor-only
    // (GoogleSignin.web.js throw ngay khi gọi signIn) → báo rõ limitation.
    if (Platform.OS === 'web') {
      setAuthError(
        'Google Sign-In is not supported on web with the current library. Please test on an Android device using a development build ("npx expo run:android").'
      );

      return;
    }

    // Expo Go không chứa native module của Google Sign-In (getEnforcing
    // sẽ throw ngay lúc import) → hiển thị limitation thay vì crash.
    if (Constants.appOwnership === 'expo') {
      setAuthError(
        'Expo Go limitation: Google Sign-In requires a development build. Run "npx expo run:android" and test on a real device.'
      );

      return;
    }

    if (!GOOGLE_ANDROID_CLIENT_ID && !GOOGLE_WEB_CLIENT_ID) {
      setAuthError(
        'Google sign-in is not configured. Add EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID and EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID to your .env file, then restart with "npx expo start -c".'
      );

      return;
    }
    let stage: 'google' | 'backend' = 'google';

    // console.log('check debug 1')
    try {
      setIsLoading(true);

      const { GoogleSignin } = await import(
        '@react-native-google-signin/google-signin'
      );

      GoogleSignin.configure(buildConfigureOptions());

      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });

      // try {
      //   await GoogleSignin.signOut();
      // } catch {}
      // console.log('check debug 2')
      // try{
        const signInResponse = await GoogleSignin.signIn();

      // }catch(error){
      //   console.log(error)
      // }
      // console.log('check debug 3')
      if (signInResponse.type !== 'success') {
        // User cancelled — không hiển thị error.
        return;
      }

      // console.log('Google sign-in successful:', profile);
      // console.log('Google sign-in successful', profile);
      // console.log('check debug 4')
      const idToken = signInResponse.data.idToken;
      


      if (!idToken) {
        setAuthError('Google sign-in did not return a valid idToken. Please try again.');
        return;
      }

      // console.log("IDTOKEN: ", idToken)

      stage = 'backend';
      const loginResult = await API_AUTH.login(idToken);
      if (!loginResult.user) {
        setAuthError('Unable to sign in because the token may be invalid or expired.');
        return;
      }

      setToken(loginResult.accessToken);
      applyUser(loginResult.user);
      setIsLoading(false);

      try {
        const currentUser = await API_AUTH.me();
        setProgress(currentUser.progress);
      } catch (error) {
        console.warn('Signed in, but failed to load user progress:', error);
      }
      // console.log('API AUTH: ', user);
      // console.log('AUTH API accessToken: ', await secureStore.getItemAsync('accessToken'))
      // console.log('AUTH API refreshToken: ', await secureStore.getItemAsync('refreshToken'))
    } catch (error) {
      const message = getAuthErrorMessage(error, stage);

      if (message) {
        setAuthError(message);
      }
    } finally {
      setIsLoading(false);
    }
  }, [applyUser]);

  const signOut = useCallback(async () => {
    try {
      await API_AUTH.logout();
    } catch (error) {
      console.warn('Unable to revoke the server session:', error);
    }

    try {
      const { GoogleSignin } = await import(
        '@react-native-google-signin/google-signin'
      );

      await GoogleSignin.signOut();
    } catch (error) {
      // Google session đã bị clear phía thiết bị hoặc Play Services không
      // khả dụng — vẫn phải reset auth state cục bộ (intentional).
      void error;
    }

    await clearStoredSession();

    setUser(null);
    setProgress(null);
    setToken(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      progress,
      token,
      isAuthenticated: user !== null,
      isLoading,
      authError,
      refreshSession,
      signInWithGoogle,
      signOut,
    }),
    [user, progress, token, isLoading, authError, refreshSession, signInWithGoogle, signOut]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider'
    );
  }

  return context;
}
