import { API, APIError } from '../index';

type VocabularyProgressResponse = {
    success: boolean;
    data: {
        isLearned: string[];
        // isLearned: boolean;
    };
};

export type VocabularyLevelProgress = {
    level: string;
    total: number;
    learned: number;
};

export const API_VOCABULARY_PROGRESS = {
    // Lấy danh sách các từ vựng đã học
    GET_ALL: async (): Promise<string[]> => {
        const response = await API<VocabularyProgressResponse>(
            'get',
            '/progress/vocabulary',
        );
        return response.data.isLearned;
    },

    GET_LEVEL_STATS: async (): Promise<VocabularyLevelProgress[]> => {
        const response = await API<{
            success: boolean;
            data: { levels: VocabularyLevelProgress[] };
        }>('get', '/progress/vocabulary/summary');
        return response.data.levels;
    },

    // Thêm một từ vựng vào danh sách đã học
    ADD: async (vocabularyId: string): Promise<void> => {
        await API('put', '/progress/vocabulary', { vocabularyId });
    },
}