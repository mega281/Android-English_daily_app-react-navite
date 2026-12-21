import { API } from './index';

export type ListeningLesson = {
  id: string;
  title: string;
  level: string;
  audioUrl: string | null;
  script: { text: string; voiceId: string | null }[];
  questions: { question: string; options: string[] }[];
};

export type ListeningAttemptResult = {
  questionIndex: number;
  answer: string;
  isCorrect: boolean;
  correctAnswer: string;
};

export type ListeningAttempt = {
  id: string;
  listeningId: string;
  title: string;
  score: number;
  totalQuestions: number;
  accuracy: number;
  results: ListeningAttemptResult[];
  createdAt: string;
};

export type ListeningAttemptSummary = Omit<ListeningAttempt, 'results'>;

export type SpeakingPrompt = {
  id: string;
  title: string;
  prompt: string;
  hint: string | null;
  level: string;
  vocabularyHints: { id: string; word: string; meaning: string }[];
};

export type SpeakingAttempt = {
  id: string;
  speakingId: string;
  title: string;
  score: number;
  pronunciation: number;
  grammar: number;
  fluency: number;
  vocabulary: number;
  aiScored: boolean;
  transcript: string | null;
  feedback: string[] | null;
  createdAt: string;
};

export type SpeakingAttemptSummary = Pick<
  SpeakingAttempt,
  'id' | 'speakingId' | 'title' | 'score' | 'aiScored' | 'createdAt'
>;

type APIResponse<T> = { success: boolean; data: T };

export async function getListeningLessons(): Promise<ListeningLesson[]> {
  const response = await API<APIResponse<ListeningLesson[]>>('GET', '/listening');
  return response.data;
}

export async function submitListeningAttempt(
  listeningId: string,
  results: { questionIndex: number; answer: string }[],
): Promise<ListeningAttempt> {
  const response = await API<APIResponse<ListeningAttempt>>(
    'POST',
    `/listening/${encodeURIComponent(listeningId)}/attempt`,
    { results },
  );
  return response.data;
}

export async function getListeningAttempts(): Promise<ListeningAttemptSummary[]> {
  const response = await API<APIResponse<ListeningAttemptSummary[]>>('GET', '/listening/attempts');
  return response.data;
}

export async function getSpeakingPrompts(): Promise<{
  prompts: SpeakingPrompt[];
  aiAvailable: boolean;
}> {
  const response = await API<APIResponse<{
    prompts: SpeakingPrompt[];
    aiAvailable: boolean;
  }>>('GET', '/speaking');
  return response.data;
}

export async function submitSpeakingAttempt(
  speakingId: string,
  audioUri?: string,
  skipAI = false,
): Promise<SpeakingAttempt> {
  let body: FormData | { skipAI: boolean } = { skipAI };
  const headers: Record<string, string> = {};

  if (audioUri && !skipAI) {
    const formData = new FormData();
    const extension = audioUri.split('.').pop()?.toLowerCase();
    const mimeType = extension === 'wav' ? 'audio/wav' : 'audio/mp4';
    formData.append('audio', {
      uri: audioUri,
      name: `speaking.${extension || 'm4a'}`,
      type: mimeType,
    } as unknown as Blob);
    body = formData;
    headers['Content-Type'] = 'multipart/form-data';
  }

  const response = await API<APIResponse<SpeakingAttempt>>(
    'POST',
    `/speaking/${encodeURIComponent(speakingId)}/attempt`,
    body,
    headers,
  );
  return response.data;
}

export async function getSpeakingAttempts(): Promise<SpeakingAttemptSummary[]> {
  const response = await API<APIResponse<SpeakingAttemptSummary[]>>('GET', '/speaking/attempts');
  return response.data;
}
