import { API, APIError } from '../index';

type SentenceProgressResponse = {
    success: boolean;
    data: {
        isLearned: string[];
        // isLearned: boolean;
    };
};

export const API_SENTENCE_PROGRESS = {
    // Lấy danh sách các câu đã học
    GET_ALL: async (): Promise<string[]> => {
        const response = await API<SentenceProgressResponse>(
            'get',
            '/progress/sentence',
        );
        return response.data.isLearned;
    },

    // Thêm một câu vào danh sách đã học
    ADD: async (sentenceId: string): Promise<void> => {
        await API('put', '/progress/sentence', { sentenceId });
    },
}