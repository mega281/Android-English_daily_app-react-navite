import { Stack } from 'expo-router';

// Stack lồng trong Practice cho Grammar: list → detail.
// Push/back chạy theo stack thật; expo-router typed routes sẽ sinh
// href /practice/grammar (index) + /practice/grammar/[id].
export default function GrammarLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
}
