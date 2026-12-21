import { API } from './index';
import type { Vocabulary } from '@/services/vocabulary-API';

export type Topic = {
	id: string;
	title: string;
	title_slug: string;
	quantity: number;
};

type TopicResponse = {
	success: boolean;
	data: Array<{
		_id: string;
		id?: string;
		title: string;
		title_slug: string;
		quantity?: number;
		// vocabularyCount?: number;
	}>;
};

export async function getAllTopics(): Promise<Topic[]> {
	const response = (await API<TopicResponse>(
		'GET',
		'/topic',
	)) as TopicResponse;
	// console.log('getAllTopics response:', response); // Log the entire response for debugging
	return response.data.map((topic) => ({
		id: topic.id ?? topic._id,
		title: topic.title,
		title_slug: topic.title_slug,
		quantity: topic.quantity ?? 0,
	}));
}

export type TopicContent = {
	topic: Topic;
	vocabulary: Vocabulary[];
	pagination: {
		total: number;
		limit: number;
		offset: number;
		hasMore: boolean;
	};
};

export async function getAllVocabularyTopicBySlug(title_slug: string, limit = 20, offset = 0): Promise<TopicContent> {
	const response = (await API<{ success: boolean; data: TopicContent }>(
		'GET',
		`/topic/${encodeURIComponent(title_slug)}?limit=${limit}&offset=${offset}`,
	)) as { success: boolean; data: TopicContent };

	return response.data;
}

export async function getTopicVocabulary(title_slug: string): Promise<Vocabulary[]> {
	return (await getAllVocabularyTopicBySlug(title_slug)).vocabulary;
}
 