import { Stack } from 'expo-router';

// Stack lồng trong tab Practice: index → listening/speaking/repeat.
// Push/back chạy theo stack thật nên router.back() luôn về đúng màn trước.
export default function PracticeLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
}
