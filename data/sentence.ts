// ============================================================================
// Mirror của: testDB/content_db.ts → sentenceSchema (Mongoose / MongoDB)
// Đây là nguồn chuẩn cho cấu trúc dữ liệu khi chuyển sang backend.
//
// - vocabularyIds: tham chiếu tới Vocabulary.id
// - grammarIds: tham chiếu tới Grammar.id
// ============================================================================

import type { VocabularyLevel } from './vocabulary';

export type Sentence = {
  id: string;

  sentence: string;
  meaning: string;

  level: VocabularyLevel;

  vocabularyIds: string[];
  grammarIds: string[];
};

export const sentenceData: Sentence[] = [
  {
    id: 'sentence_001',
    sentence: 'I usually go swimming when I need to relax.',
    meaning: 'Tôi thường đi bơi khi cần thư giãn.',
    level: 'A1',
    vocabularyIds: [],
    grammarIds: ['grammar_001'],
  },

  {
    id: 'sentence_002',
    sentence: 'I tend to listen to music when I feel stressed.',
    meaning: 'Tôi thường nghe nhạc khi cảm thấy căng thẳng.',
    level: 'A2',
    vocabularyIds: [],
    grammarIds: [],
  },

  {
    id: 'sentence_003',
    sentence: 'I want to improve my English every day.',
    meaning: 'Tôi muốn cải thiện tiếng Anh mỗi ngày.',
    level: 'A2',
    vocabularyIds: ['vocab_001'],
    grammarIds: ['grammar_001'],
  },

  {
    id: 'sentence_004',
    sentence: 'I usually spend my free time reading books.',
    meaning: 'Tôi thường dành thời gian rảnh để đọc sách.',
    level: 'A1',
    vocabularyIds: [],
    grammarIds: ['grammar_001'],
  },

  {
    id: 'sentence_005',
    sentence: 'I think practicing every day is very important.',
    meaning: 'Tôi nghĩ luyện tập mỗi ngày là rất quan trọng.',
    level: 'A2',
    vocabularyIds: [],
    grammarIds: [],
  },
];