// ============================================================================
// Mirror của: testDB/content_db.ts → vocabularySchema (Mongoose / MongoDB)
// Đây là nguồn chuẩn cho cấu trúc dữ liệu khi chuyển sang backend.
// ============================================================================

export type VocabularyLevel = 'A1' | 'A2' | 'B1' | 'B2';

export type PartOfSpeech =
  | 'noun'
  | 'verb'
  | 'adjective'
  | 'adverb';

export type WordForm = {
  word: string;
  partOfSpeech: PartOfSpeech;

  meaning?: string;
};

export type Vocabulary = {
  id: string;

  word: string;
  meaning: string;

  pronunciation?: string;
  audioUrl?: string | null;

  partOfSpeech?: PartOfSpeech;

  synonyms: string[];

  wordForms: WordForm[];

  examples: string[];

  level: VocabularyLevel;

  // Nhóm/topic mà từ vựng thuộc về (một từ có thể thuộc nhiều nhóm).
  // id của nhóm khớp với topic.id trong data/topic.ts.
  // Chỉ dùng để lọc nội dung — KHÔNG chứa thông tin progress/user.
  groups: string[];
};

export const vocabularyData: Vocabulary[] = [
  {
    id: 'vocab_001',
    word: 'improve',
    meaning: 'cải thiện',
    pronunciation: '/ɪmˈpruːv/',
    audioUrl: null,
    partOfSpeech: 'verb',

    synonyms: ['enhance', 'upgrade'],

    wordForms: [
      {
        word: 'improvement',
        partOfSpeech: 'noun',
        meaning: 'sự cải thiện',
      },
      {
        word: 'improved',
        partOfSpeech: 'adjective',
        meaning: 'được cải thiện',
      },
    ],

    examples: ['I want to improve my English.'],
    level: 'A2',

    groups: ['daily-life', 'education', 'work', 'a2'],
  },

  {
    id: 'vocab_002',
    word: 'success',
    meaning: 'sự thành công',
    pronunciation: '/səkˈses/',
    audioUrl: null,
    partOfSpeech: 'noun',

    synonyms: ['achievement', 'victory'],

    wordForms: [
      {
        word: 'successful',
        partOfSpeech: 'adjective',
        meaning: 'thành công',
      },
      {
        word: 'succeed',
        partOfSpeech: 'verb',
        meaning: 'đạt được thành công',
      },
      {
        word: 'successfully',
        partOfSpeech: 'adverb',
        meaning: 'một cách thành công',
      },
    ],

    examples: ['Hard work is the key to success.'],
    level: 'B1',

    groups: ['work', 'education', 'b1'],
  },

  {
    id: 'vocab_003',
    word: 'happy',
    meaning: 'hạnh phúc, vui vẻ',
    pronunciation: '/ˈhæpi/',
    audioUrl: null,
    partOfSpeech: 'adjective',

    synonyms: ['glad', 'cheerful'],

    wordForms: [
      {
        word: 'happiness',
        partOfSpeech: 'noun',
        meaning: 'niềm hạnh phúc',
      },
      {
        word: 'happily',
        partOfSpeech: 'adverb',
        meaning: 'một cách vui vẻ',
      },
    ],

    examples: ['She looks very happy today.'],
    level: 'A1',

    groups: ['daily-life', 'emotions', 'a1'],
  },

  {
    id: 'vocab_004',
    word: 'decide',
    meaning: 'quyết định',
    pronunciation: '/dɪˈsaɪd/',
    audioUrl: null,
    partOfSpeech: 'verb',

    synonyms: ['determine', 'choose'],

    wordForms: [
      {
        word: 'decision',
        partOfSpeech: 'noun',
        meaning: 'quyết định',
      },
      {
        word: 'decisive',
        partOfSpeech: 'adjective',
        meaning: 'dứt khoát, quyết đoán',
      },
    ],

    examples: ['I need to decide what to do next.'],
    level: 'B1',

    groups: ['daily-life', 'work', 'b1'],
  },

  {
    id: 'vocab_005',
    word: 'care',
    meaning: 'quan tâm, chăm sóc',
    pronunciation: '/keər/',
    audioUrl: null,
    partOfSpeech: 'verb',

    synonyms: ['mind', 'worry'],

    wordForms: [
      {
        word: 'care',
        partOfSpeech: 'noun',
        meaning: 'sự quan tâm, sự chăm sóc',
      },
      {
        word: 'careful',
        partOfSpeech: 'adjective',
        meaning: 'cẩn thận',
      },
      {
        word: 'carefully',
        partOfSpeech: 'adverb',
        meaning: 'một cách cẩn thận',
      },
    ],

    examples: ['Please take care of yourself.'],
    level: 'A1',

    groups: ['family', 'health', 'daily-life', 'a1'],
  },

  {
    id: 'vocab_006',
    word: 'education',
    meaning: 'giáo dục',
    pronunciation: '/ˌedʒuˈkeɪʃən/',
    audioUrl: null,
    partOfSpeech: 'noun',

    synonyms: ['teaching', 'schooling'],

    wordForms: [
      {
        word: 'educate',
        partOfSpeech: 'verb',
        meaning: 'giáo dục',
      },
      {
        word: 'educated',
        partOfSpeech: 'adjective',
        meaning: 'có học thức',
      },
      {
        word: 'educational',
        partOfSpeech: 'adjective',
        meaning: 'mang tính giáo dục',
      },
    ],

    examples: ['Education is important for everyone.'],
    level: 'B1',

    groups: ['education', 'b1'],
  },

  {
    id: 'vocab_007',
    word: 'different',
    meaning: 'khác nhau',
    pronunciation: '/ˈdɪfrənt/',
    audioUrl: null,
    partOfSpeech: 'adjective',

    synonyms: ['distinct', 'various'],

    wordForms: [
      {
        word: 'difference',
        partOfSpeech: 'noun',
        meaning: 'sự khác biệt',
      },
      {
        word: 'differ',
        partOfSpeech: 'verb',
        meaning: 'khác nhau',
      },
      {
        word: 'differently',
        partOfSpeech: 'adverb',
        meaning: 'một cách khác biệt',
      },
    ],

    examples: ['People have different opinions.'],
    level: 'A2',

    groups: ['shopping', 'daily-life', 'a2'],
  },

  {
    id: 'vocab_008',
    word: 'health',
    meaning: 'sức khỏe',
    pronunciation: '/helθ/',
    audioUrl: null,
    partOfSpeech: 'noun',

    synonyms: ['wellbeing', 'fitness'],

    wordForms: [
      {
        word: 'healthy',
        partOfSpeech: 'adjective',
        meaning: 'khỏe mạnh',
      },
      {
        word: 'healthily',
        partOfSpeech: 'adverb',
        meaning: 'một cách lành mạnh',
      },
    ],

    examples: ['Exercise is good for your health.'],
    level: 'A1',

    groups: ['health', 'a1'],
  },

  {
    id: 'vocab_009',
    word: 'communicate',
    meaning: 'giao tiếp',
    pronunciation: '/kəˈmjuːnɪkeɪt/',
    audioUrl: null,
    partOfSpeech: 'verb',

    synonyms: ['interact', 'connect'],

    wordForms: [
      {
        word: 'communication',
        partOfSpeech: 'noun',
        meaning: 'sự giao tiếp',
      },
      {
        word: 'communicative',
        partOfSpeech: 'adjective',
        meaning: 'cởi mở, dễ giao tiếp',
      },
    ],

    examples: [
      'English helps us communicate with people around the world.',
    ],
    level: 'B1',

    groups: ['communication', 'technology', 'work', 'b1'],
  },

  {
    id: 'vocab_010',
    word: 'possible',
    meaning: 'có thể',
    pronunciation: '/ˈpɒsəbəl/',
    audioUrl: null,
    partOfSpeech: 'adjective',

    synonyms: ['feasible', 'achievable'],

    wordForms: [
      {
        word: 'possibility',
        partOfSpeech: 'noun',
        meaning: 'khả năng',
      },
      {
        word: 'possibly',
        partOfSpeech: 'adverb',
        meaning: 'có lẽ, có thể',
      },
      {
        word: 'impossible',
        partOfSpeech: 'adjective',
        meaning: 'không thể',
      },
    ],

    examples: ['Is it possible to finish this today?'],
    level: 'B1',

    groups: ['travel', 'daily-life', 'b1'],
  },

  {
    id: 'vocab_011',
    word: 'airport',
    meaning: 'sân bay',
    pronunciation: '/ˈeəpɔːt/',
    audioUrl: null,
    partOfSpeech: 'noun',
    synonyms: [],
    wordForms: [],
    examples: ['We arrived at the airport two hours early.'],
    level: 'A2',

    groups: ['travel', 'a2'],
  },

  {
    id: 'vocab_012',
    word: 'ticket',
    meaning: 'vé (xe, phim, máy bay)',
    pronunciation: '/ˈtɪkɪt/',
    audioUrl: null,
    partOfSpeech: 'noun',
    synonyms: [],
    wordForms: [],
    examples: ['I booked my ticket online yesterday.'],
    level: 'A2',

    groups: ['travel', 'shopping', 'a2'],
  },

  {
    id: 'vocab_013',
    word: 'hotel',
    meaning: 'khách sạn',
    pronunciation: '/həʊˈtel/',
    audioUrl: null,
    partOfSpeech: 'noun',
    synonyms: [],
    wordForms: [],
    examples: ['The hotel is near the beach.'],
    level: 'A1',

    groups: ['travel', 'a1'],
  },

  {
    id: 'vocab_014',
    word: 'journey',
    meaning: 'chuyến đi, hành trình',
    pronunciation: '/ˈdʒɜːni/',
    audioUrl: null,
    partOfSpeech: 'noun',
    synonyms: ['trip'],
    wordForms: [],
    examples: ['The journey to the mountains took three hours.'],
    level: 'B1',

    groups: ['travel', 'b1'],
  },

  {
    id: 'vocab_015',
    word: 'passport',
    meaning: 'hộ chiếu',
    pronunciation: '/ˈpɑːspɔːt/',
    audioUrl: null,
    partOfSpeech: 'noun',
    synonyms: [],
    wordForms: [],
    examples: ['You need a passport to travel abroad.'],
    level: 'A2',

    groups: ['travel', 'a2'],
  },

  {
    id: 'vocab_016',
    word: 'breakfast',
    meaning: 'bữa sáng',
    pronunciation: '/ˈbrekfəst/',
    audioUrl: null,
    partOfSpeech: 'noun',
    synonyms: [],
    wordForms: [],
    examples: ['I have breakfast at seven every morning.'],
    level: 'A1',

    groups: ['food-drinks', 'daily-life', 'a1'],
  },

  {
    id: 'vocab_017',
    word: 'restaurant',
    meaning: 'nhà hàng',
    pronunciation: '/ˈrestrɒnt/',
    audioUrl: null,
    partOfSpeech: 'noun',
    synonyms: [],
    wordForms: [],
    examples: ['This restaurant serves great pizza.'],
    level: 'A1',

    groups: ['food-drinks', 'travel', 'a1'],
  },

  {
    id: 'vocab_018',
    word: 'parent',
    meaning: 'cha hoặc mẹ; phụ huynh',
    pronunciation: '/ˈpeərənt/',
    audioUrl: null,
    partOfSpeech: 'noun',
    synonyms: ['father', 'mother'],
    wordForms: [],
    examples: ['My parents live in a small town.'],
    level: 'A1',

    groups: ['family', 'a1'],
  },

  {
    id: 'vocab_019',
    word: 'family',
    meaning: 'gia đình',
    pronunciation: '/ˈfæməli/',
    audioUrl: null,
    partOfSpeech: 'noun',
    synonyms: [],
    wordForms: [],
    examples: ['She spends the weekend with her family.'],
    level: 'A1',

    groups: ['family', 'a1'],
  },

  {
    id: 'vocab_020',
    word: 'computer',
    meaning: 'máy tính',
    pronunciation: '/kəmˈpjuːtə/',
    audioUrl: null,
    partOfSpeech: 'noun',
    synonyms: [],
    wordForms: [],
    examples: ['I use my computer for online lessons.'],
    level: 'A1',

    groups: ['technology', 'work', 'a1'],
  },

  {
    id: 'vocab_021',
    word: 'internet',
    meaning: 'mạng internet',
    pronunciation: '/ˈɪntənet/',
    audioUrl: null,
    partOfSpeech: 'noun',
    synonyms: [],
    wordForms: [],
    examples: ['The internet makes learning English easier.'],
    level: 'A2',

    groups: ['technology', 'communication', 'a2'],
  },

  {
    id: 'vocab_022',
    word: 'weather',
    meaning: 'thời tiết',
    pronunciation: '/ˈweðə/',
    audioUrl: null,
    partOfSpeech: 'noun',
    synonyms: [],
    wordForms: [],
    examples: ['The weather is sunny today.'],
    level: 'A1',

    groups: ['nature', 'travel', 'a1'],
  },

  {
    id: 'vocab_023',
    word: 'river',
    meaning: 'con sông',
    pronunciation: '/ˈrɪvə/',
    audioUrl: null,
    partOfSpeech: 'noun',
    synonyms: [],
    wordForms: [],
    examples: ['We walked along the river after dinner.'],
    level: 'A1',

    groups: ['nature', 'a1'],
  },

  {
    id: 'vocab_024',
    word: 'buy',
    meaning: 'mua',
    pronunciation: '/baɪ/',
    audioUrl: null,
    partOfSpeech: 'verb',
    synonyms: ['purchase'],
    wordForms: [
      {
        word: 'bought',
        partOfSpeech: 'verb',
        meaning: 'dạng quá khứ của "buy"',
      },
    ],
    examples: ['I want to buy a new dictionary.'],
    level: 'A1',

    groups: ['shopping', 'daily-life', 'a1'],
  },

  {
    id: 'vocab_025',
    word: 'price',
    meaning: 'giá cả',
    pronunciation: '/praɪs/',
    audioUrl: null,
    partOfSpeech: 'noun',
    synonyms: ['cost'],
    wordForms: [],
    examples: ['The price of the ticket is too high.'],
    level: 'A2',

    groups: ['shopping', 'a2'],
  },

  {
    id: 'vocab_026',
    word: 'angry',
    meaning: 'tức giận',
    pronunciation: '/ˈæŋɡri/',
    audioUrl: null,
    partOfSpeech: 'adjective',
    synonyms: ['mad'],
    wordForms: [
      {
        word: 'angrily',
        partOfSpeech: 'adverb',
        meaning: 'một cách tức giận',
      },
      {
        word: 'anger',
        partOfSpeech: 'noun',
        meaning: 'sự tức giận',
      },
    ],
    examples: ['He was angry because the bus was late.'],
    level: 'A1',

    groups: ['emotions', 'a1'],
  },

  {
    id: 'vocab_027',
    word: 'excited',
    meaning: 'hào hứng, phấn khích',
    pronunciation: '/ɪkˈsaɪtɪd/',
    audioUrl: null,
    partOfSpeech: 'adjective',
    synonyms: ['thrilled'],
    wordForms: [
      {
        word: 'exciting',
        partOfSpeech: 'adjective',
        meaning: 'thú vị, gây hào hứng',
      },
      {
        word: 'excitement',
        partOfSpeech: 'noun',
        meaning: 'sự phấn khích',
      },
    ],
    examples: ['I am excited about the trip next week.'],
    level: 'A2',

    groups: ['emotions', 'a2'],
  },

  {
    id: 'vocab_028',
    word: 'message',
    meaning: 'tin nhắn',
    pronunciation: '/ˈmesɪdʒ/',
    audioUrl: null,
    partOfSpeech: 'noun',
    synonyms: [],
    wordForms: [],
    examples: ['I sent her a message this morning.'],
    level: 'A2',

    groups: ['communication', 'technology', 'a2'],
  },

  {
    id: 'vocab_029',
    word: 'conversation',
    meaning: 'cuộc trò chuyện',
    pronunciation: '/ˌkɒnvəˈseɪʃn/',
    audioUrl: null,
    partOfSpeech: 'noun',
    synonyms: ['talk'],
    wordForms: [
      {
        word: 'converse',
        partOfSpeech: 'verb',
        meaning: 'trò chuyện',
      },
    ],
    examples: ['We had a long conversation about learning English.'],
    level: 'B1',

    groups: ['communication', 'b1'],
  },

  {
    id: 'vocab_030',
    word: 'achieve',
    meaning: 'đạt được, giành được',
    pronunciation: '/əˈtʃiːv/',
    audioUrl: null,
    partOfSpeech: 'verb',
    synonyms: ['accomplish', 'attain'],
    wordForms: [
      {
        word: 'achievement',
        partOfSpeech: 'noun',
        meaning: 'thành tựu',
      },
      {
        word: 'achievable',
        partOfSpeech: 'adjective',
        meaning: 'có thể đạt được',
      },
    ],
    examples: ['She achieved her goal of speaking English fluently.'],
    level: 'B2',

    groups: ['work', 'education', 'b2'],
  },

  {
    id: 'vocab_031',
    word: 'opportunity',
    meaning: 'cơ hội',
    pronunciation: '/ˌɒpəˈtjuːnəti/',
    audioUrl: null,
    partOfSpeech: 'noun',
    synonyms: ['chance'],
    wordForms: [],
    examples: ['Practicing every day gives you more opportunities.'],
    level: 'B2',

    groups: ['work', 'education', 'b2'],
  },
];