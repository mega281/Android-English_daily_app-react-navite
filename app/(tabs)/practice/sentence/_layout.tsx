import { Stack } from 'expo-router';

// Stack lồng trong Practice cho Sentence: list → detail.
// Push/back chạy theo stack thật; typed routes sinh
// /practice/sentence (index) + /practice/sentence/[id].
export default function SentenceLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
}
