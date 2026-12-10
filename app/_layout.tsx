import { Stack } from 'expo-router';
import 'react-native-reanimated';

import { AuthProvider } from '@/context/auth-context';
import { PracticeProgressProvider } from '@/context/practice-progress-context';
import { TopicContentProvider } from '@/context/topic-context';
import { VocabularyProvider } from '@/context/vocabulary-context';
import { VocabularyProgressProvider } from '@/context/vocabulary-progress-context';
import { GrammarProvider} from '@/context/grammar-context'
import { GrammarProgressProvider } from '@/context/grammar-progress-context';
import { SentenceProvider} from '@/context/sentence-context'
import { SentenceProgressProvider } from '@/context/sentence-progress-context';

export const unstable_settings = {
  anchor: '(tabs)',
};

// Root layout CHỈ mount providers + Root <Stack> — luôn render navigator
// ngay từ lần render đầu tiên.
//
// Auth protection là DECLARATIVE, không gọi router trong useEffect:
// - (tabs)/_layout.tsx : <Redirect href="/login" /> khi isLoading=false
//   và chưa đăng nhập (toàn bộ màn trong (tabs) là protected routes).
// - login.tsx          : <Redirect href="/" /> khi đã đăng nhập.
// - /auth-debug        : public route, không bị guard chạm tới.
// `<Redirect>` render bên trong screen đã mounted → không thể xảy ra lỗi
// "Attempted to navigate before mounting the Root Layout component".
export default function RootLayout() {
  return (
    <AuthProvider>
      <PracticeProgressProvider>
        <VocabularyProvider>
          <VocabularyProgressProvider>
            <TopicContentProvider>
              <GrammarProvider>
                <GrammarProgressProvider>
                  <SentenceProvider>
                    <SentenceProgressProvider>
                    <Stack>
                    <Stack.Screen
                      name="(tabs)"
                      options={{ headerShown: false }}
                    />

                    <Stack.Screen
                      name="login"
                      options={{ headerShown: false }}
                    />

                    <Stack.Screen
                      name="auth-debug"
                      options={{ headerShown: false }}
                    />
                    </Stack>
                    </SentenceProgressProvider>
                  </SentenceProvider>
                </GrammarProgressProvider>
              </GrammarProvider>
            </TopicContentProvider>
          </VocabularyProgressProvider>
        </VocabularyProvider>
      </PracticeProgressProvider>
    </AuthProvider>
  );
}
