export type {
  Grammar,
} from '../data/grammar';
export type {
  Listening,
  ListeningQuestion,
  ListeningScriptLine,
} from '../data/listening';
export type {
  Sentence,
} from '../data/sentence';
export type {
  Speaking,
} from '../data/speaking';
export type {
  TTSVoice,
  TTSVoiceGender,
} from '../data/tts-voice';
export type {
  PartOfSpeech,
  Vocabulary,
  VocabularyLevel,
  WordForm,
} from '../data/vocabulary';

export type TopicRecord = {
  id: string;
  title: string;
  title_slug: string;
};
