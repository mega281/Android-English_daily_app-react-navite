import { API } from './index';

export type SentenceSummary = {
    id: string;
    sentence: string;
    meaning: string;
};

export type SentenceDetail = SentenceSummary & {
    level: string;
    vocabularyIds: string[];
    grammarIds: string[];
};

type SentenceSummaryResponse = {
    success: boolean;
    data: Array<{
        _id: string;
        id?: string;
        sentence: string;
        meaning: string;
    }>;
};

type SentenceDetailResponse = {
    success: boolean;
    data: {
        _id: string;
        id?: string;
        sentence: string;
        level: string;
        meaning: string;
        vocabularyIds: Array<string | { _id: string }>;
        grammarIds: Array<string | { _id: string }>;
    };
};

const normalizeSummary = (
    sentence: SentenceSummaryResponse['data'][number],
): SentenceSummary => ({
    id: sentence.id ?? sentence._id,
    sentence: sentence.sentence,
    meaning: sentence.meaning,
});

const normalizeReferenceIds = (
    references: Array<string | { _id: string }>,
): string[] => references.map((reference) => (
    typeof reference === 'string' ? reference : reference._id
));

const normalizeDetail = (
    sentence: SentenceDetailResponse['data'],
): SentenceDetail => ({
    id: sentence.id ?? sentence._id,
    sentence: sentence.sentence,
    level: sentence.level,
    meaning: sentence.meaning,
    vocabularyIds: normalizeReferenceIds(sentence.vocabularyIds),
    grammarIds: normalizeReferenceIds(sentence.grammarIds),
});


export const API_SENTENCE = {
    GET_ALL: async (): Promise<SentenceSummary[]> => {
        const response = await API<SentenceSummaryResponse>(
            'get',
            '/sentence'
        );

        return response.data.map(normalizeSummary);
    },

    GET: async (id: string): Promise<SentenceDetail> => {
        const response = await API<SentenceDetailResponse>(
            'get',
            `/sentence/${encodeURIComponent(id)}`,
        );

        return normalizeDetail(response.data);
    },
    UPDATE: async()=>{},
    DELETE: async()=>{},
    CREATE: async()=>{},
}