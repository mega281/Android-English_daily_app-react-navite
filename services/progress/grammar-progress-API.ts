import { API, APIError } from '../index';

type GrammarProgressResponse = {
    success: boolean;
    data: {
        isLearned: string[];
        // isLearned: boolean;
    };
};

export const API_GRAMMAR_PROGRESS = {
    // Lấy danh sách các ngữ pháp đã học
    GET_ALL: async (): Promise<string[]> => {
        const response = await API<GrammarProgressResponse>(
            'get',
            '/progress/grammar',
        );
        return response.data.isLearned;
    },

    // Thêm một ngữ pháp vào danh sách đã học
    ADD: async (grammarId: string): Promise<void> => {
        await API('put', '/progress/grammar', { grammarId });
    },
}