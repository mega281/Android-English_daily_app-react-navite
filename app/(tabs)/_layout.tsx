import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  House,
  BookOpen,
  Headphones,
  ChartNoAxesColumn,
} from 'lucide-react-native';

import { colors } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { Redirect } from 'expo-router';

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  // Auth guard DECLARATIVE: toàn bộ màn trong (tabs) là protected routes —
  // /login và /auth-debug nằm ngoài nhóm này nên không bị guard chạm tới.
  //
  // LƯU Ý: guard đang được TẠM TẮT (khối bên dưới được comment) để có thể
  // test các tính năng khác mà không cần đăng nhập. Khi bật lại:
  // uncomment khối if bên dưới + import Redirect từ 'expo-router' +
  // thêm isAuthenticated vào destructure của useAuth().
  const { isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Redirect href="/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,

        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,

          height: 75 + insets.bottom,
          paddingBottom: insets.bottom,
          paddingTop: 10,
        },

        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <House size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="learn"
        options={{
          title: 'Learn',
          tabBarIcon: ({ color, size }) => (
            <BookOpen size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="practice"
        options={{
          title: 'Practice',
          tabBarIcon: ({ color, size }) => (
            <Headphones size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="progress"
        options={{
          title: 'Progress',
          tabBarIcon: ({ color, size }) => (
            <ChartNoAxesColumn size={size} color={color} />
          ),
        }}
      />

      </Tabs>
      
  );
}