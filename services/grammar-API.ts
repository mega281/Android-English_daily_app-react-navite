import { API } from './index';


export type Grammar = {
	id: string;
	title: string;
	level: string;
	explanation: string;
    structure: string;
    examples: string[];
};

type GrammarResponse = {
	success: boolean;
	data: Array<{
		_id: string;
		id?: string;
		title: string;
		level: string;
		explanation: string;
        structure: string;
        examples: string[];
		// vocabularyCount?: number;
	}>;
};

const normalizeGrammar = (
    grammar: GrammarResponse['data'][number],
): Grammar => ({
    id: grammar.id ?? grammar._id,
    title: grammar.title,
    level: grammar.level,
    explanation: grammar.explanation,
    structure: grammar.structure,
    examples: grammar.examples,
});


export const API_GRAMMAR = {
    GET_ALL: async (): Promise<Grammar[]> => {
        const response = await API<GrammarResponse>(
            'get',
            '/grammar'
        );

        return response.data.map(normalizeGrammar);
    },

    
    GET: async()=>{

    },
    UPDATE: async()=>{},
    DELETE: async()=>{},
    CREATE: async()=>{},
}