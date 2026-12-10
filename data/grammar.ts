// ============================================================================
// Mirror của: testDB/content_db.ts → grammarSchema (Mongoose / MongoDB)
// Đây là nguồn chuẩn cho cấu trúc dữ liệu khi chuyển sang backend.
// ============================================================================

import type { VocabularyLevel } from './vocabulary';

export type Grammar = {
  id: string;

  title: string;
  level: VocabularyLevel;

  explanation: string;
  structure: string;
  examples: string[];
};

export const grammarData: Grammar[] = [
  {
    id: 'grammar_001',
    title: 'Present Simple',
    level: 'A1',
    explanation:
      'Dùng để nói về thói quen, sự thật luôn đúng và lịch trình cố định.',
    structure: 'S + V(s/es)',
    examples: [
      'I usually go swimming on Sunday.',
      'She drinks coffee every morning.',
    ],
  },

  {
    id: 'grammar_002',
    title: 'Articles: a / an',
    level: 'A1',
    explanation:
      '"a/an" đứng trước danh từ đếm được số ít khi nhắc lần đầu.',
    structure: 'a/an + danh từ số ít',
    examples: [
      'I read a book every night.',
      'She has an idea.',
    ],
  },

  {
    id: 'grammar_003',
    title: 'Present Continuous',
    level: 'A2',
    explanation:
      'Diễn tả hành động đang diễn ra ngay lúc nói hoặc xung quanh thời điểm nói.',
    structure: 'S + am/is/are + V-ing',
    examples: [
      'I am studying English now.',
      'They are cooking dinner.',
    ],
  },

  {
    id: 'grammar_004',
    title: 'Past Simple',
    level: 'B1',
    explanation:
      'Diễn tả hành động đã xảy ra và kết thúc trong quá khứ với thời điểm xác định.',
    structure: 'S + V2/V-ed',
    examples: [
      'I watched a movie last night.',
      'We went to the park yesterday.',
    ],
  },

  {
    id: 'grammar_005',
    title: 'Present Perfect',
    level: 'B2',
    explanation:
      'Diễn tả hành động đã hoàn thành nhưng vẫn còn liên quan đến hiện tại.',
    structure: 'S + have/has + V3/V-ed',
    examples: [
      'I have finished my homework.',
      'She has lived here for five years.',
    ],
  },
];