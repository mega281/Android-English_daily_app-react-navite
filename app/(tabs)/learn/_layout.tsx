import { Stack } from 'expo-router';

// Stack lồng trong tab Learn: topic grid → topic vocabulary list → detail.
// Push/back chạy theo stack thật nên router.back() luôn về đúng màn trước.
export default function LearnLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
}
