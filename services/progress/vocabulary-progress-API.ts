import { API, APIError } from '../index';

type VocabularyProgressResponse = {
    success: boolean;
    data: {
        isLearned: string[];
        // isLearned: boolean;
    };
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

    // Thêm một từ vựng vào danh sách đã học
    ADD: async (vocabularyId: string): Promise<void> => {
        await API('put', '/progress/vocabulary', { vocabularyId });
    },
}