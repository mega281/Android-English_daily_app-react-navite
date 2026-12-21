import { API } from './index';

export type GrammarSummary = {
  id: string;
  title: string;
  level: string;
  explanation: string;
  structure: string;
};

export type Grammar = GrammarSummary & {
  examples: string[];
};

type GrammarSummaryResponse = {
  success: boolean;
  data: Array<{
    id?: string;
    _id?: string;
    title: string;
    level: string;
    explanation: string;
    structure: string;
  }>;
};

type GrammarDetailResponse = {
  success: boolean;
  data: {
    id?: string;
    _id?: string;
    title: string;
    level: string;
    explanation: string;
    structure: string;
    examples: string[];
  };
};

function requireId(id?: string, legacyId?: string): string {
  const resolvedId = id ?? legacyId;
  if (!resolvedId) {
    throw new Error('Grammar response is missing an id');
  }
  return resolvedId;
}

export const API_GRAMMAR = {
  GET_ALL: async (): Promise<GrammarSummary[]> => {
    const response = await API<GrammarSummaryResponse>('get', '/grammar');
    return response.data.map((grammar) => ({
      id: requireId(grammar.id, grammar._id),
      title: grammar.title,
      level: grammar.level,
      explanation: grammar.explanation,
      structure: grammar.structure,
    }));
  },

  GET: async (id: string): Promise<Grammar> => {
    const response = await API<GrammarDetailResponse>(
      'get',
      `/grammar/${encodeURIComponent(id)}`,
    );
    return {
      id: requireId(response.data.id, response.data._id),
      title: response.data.title,
      level: response.data.level,
      explanation: response.data.explanation,
      structure: response.data.structure,
      examples: response.data.examples,
    };
  },
};
