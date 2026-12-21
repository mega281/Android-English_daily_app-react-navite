import { API, APIError } from './index';


export type VocabularyLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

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

type VocabularyApiGroup = string | { _id: string };

type VocabularyApiData = Omit<Vocabulary, 'id' | 'groups'> & {
    _id?: string;
    id?: string;
    groups: VocabularyApiGroup[];
};

type VocabularyApiResponse = {
    success: boolean;
    data: VocabularyApiData | VocabularyApiData[] | {
        items: VocabularyApiData[];
        total: number;
        limit: number;
        offset: number;
        hasMore: boolean;
    };
};

export type VocabularyPage = {
    items: Vocabulary[];
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
};

const normalizeVocabulary = (data: VocabularyApiData): Vocabulary => {
    const { _id, id, groups, ...vocabulary } = data;
    const vocabularyId = id ?? _id;
    if (!vocabularyId) {
        throw new Error('Vocabulary response is missing an id');
    }

    return {
        ...vocabulary,
        id: vocabularyId,
        groups: groups.map((group) =>
            typeof group === 'string' ? group : group._id,
        ),
    };
};

// ============================================================================
// Vocabulary API Functions - Với async/await + error handling
// ============================================================================
export const API_VOCABULARY = {
    GET_PAGE: async (limit = 20, offset = 0): Promise<VocabularyPage> => {
        const response = await API<VocabularyApiResponse>(
            'get',
            `/vocabulary?limit=${limit}&offset=${offset}`,
        );
        if (Array.isArray(response.data) || !('items' in response.data)) {
            throw new Error('Vocabulary page response is invalid');
        }
        return {
            ...response.data,
            items: response.data.items.map(normalizeVocabulary),
        };
    },

    GET_ALL: async (): Promise<Vocabulary[]> => {
        return (await API_VOCABULARY.GET_PAGE()).items;
    },


    // Lấy một từ vựng theo ID
    // getVocabularyById   
    GET: async (id: string): Promise<Vocabulary> => {
        const response = await API<VocabularyApiResponse>(
            'get',
            `/vocabulary/${encodeURIComponent(id)}`,
        );

        const payload = response.data;

        if (Array.isArray(payload)) {
            if (payload.length === 0) {
                throw new Error(`Vocabulary with id "${id}" not found`);
            }

            return normalizeVocabulary(payload[0]);
        }

        if ('items' in payload) {
            throw new Error('Vocabulary detail response is invalid');
        }
        return normalizeVocabulary(payload);
    },
    

    
    // Tạo từ vựng mới
    // createVocabulary
    CREATE: async (data: Omit<Vocabulary, 'id'>): Promise<Vocabulary> => {
        return await API("post", `/vocabulary`, data);
    },


    
    
    // Cập nhật từ vựng
    // updateVocabulary
    UPDATE: async (id: string, data: Partial<Vocabulary>): Promise<Vocabulary> => {
        return await API("put", `/vocabulary/${id}`, data);
    },
    
    // Xóa từ vựng
    // deleteVocabulary
    DELETE: async (id: string): Promise<{ success: boolean }> => {
        return await API("delete", `/vocabulary/${id}`);
    },
}

// ============================================================================
// Helper Functions - Xử lý lỗi + logging
// ============================================================================
export const fetchVocabularyWithErrorHandling = async (id: string) => {
    try {
        const vocabulary = await API_VOCABULARY.GET(id);
        console.log('✅ Lấy từ vựng thành công:', vocabulary);
        return vocabulary;
    } catch (error) {
        if (error instanceof APIError) {
            if (error.statusCode === 404) {
                console.error('❌ Từ vựng không tồn tại');
            } else if (error.statusCode === 401) {
                console.error('❌ Token hết hạn, vui lòng đăng nhập lại');
            } else {
                console.error(`❌ Lỗi: ${error.message}`);
            }
        }
        return null;
    }
}

export const fetchAllVocabularyWithErrorHandling = async () => {
    try {
        const vocabularies = await API_VOCABULARY.GET_ALL();
        // console.log('✅ Lấy danh sách từ vựng thành công:', vocabularies.length, 'items');
        return vocabularies;
    } catch (error) {
        if (error instanceof APIError) {
            console.error(`❌ Lỗi lấy danh sách: ${error.message}`);
        }
        return [];
    }
}