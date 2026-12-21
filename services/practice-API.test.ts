import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { API } from './index';
import {
  getListeningLessons,
  getSpeakingPrompts,
  submitListeningAttempt,
  submitSpeakingAttempt,
} from './practice-API';

jest.mock('./index', () => ({
  API: jest.fn(),
}));

const mockedAPI = jest.mocked(API);

describe('practice API client', () => {
  beforeEach(() => {
    mockedAPI.mockReset();
  });

  it('loads Listening lessons from the response data', async () => {
    const lessons = [{ id: 'listening-1', title: 'Morning' }];
    mockedAPI.mockResolvedValue({ data: lessons });

    await expect(getListeningLessons()).resolves.toEqual(lessons);
    expect(mockedAPI).toHaveBeenCalledWith('GET', '/listening');
  });

  it('sends selected Listening answers to the grading endpoint', async () => {
    const attempt = { id: 'attempt-1', score: 1 };
    const answers = [{ questionIndex: 0, answer: 'At home' }];
    mockedAPI.mockResolvedValue({ data: attempt });

    await expect(submitListeningAttempt('lesson/1', answers)).resolves.toEqual(attempt);
    expect(mockedAPI).toHaveBeenCalledWith(
      'POST',
      '/listening/lesson%2F1/attempt',
      { results: answers },
    );
  });

  it('saves a Speaking attempt without requesting AI scoring', async () => {
    const attempt = { id: 'speaking-attempt-1', aiScored: false };
    mockedAPI.mockResolvedValue({ data: attempt });

    await expect(submitSpeakingAttempt('prompt-1', undefined, true)).resolves.toEqual(attempt);
    expect(mockedAPI).toHaveBeenCalledWith(
      'POST',
      '/speaking/prompt-1/attempt',
      { skipAI: true },
      {},
    );
  });

  it('uploads recorded audio as multipart data for optional AI scoring', async () => {
    mockedAPI.mockResolvedValue({ data: { id: 'speaking-attempt-2', aiScored: true } });

    await submitSpeakingAttempt('prompt-1', 'file:///practice.m4a');

    expect(mockedAPI).toHaveBeenCalledWith(
      'POST',
      '/speaking/prompt-1/attempt',
      expect.any(FormData),
      { 'Content-Type': 'multipart/form-data' },
    );
  });

  it('loads Speaking prompts and the server AI availability flag', async () => {
    const result = { prompts: [{ id: 'prompt-1' }], aiAvailable: false };
    mockedAPI.mockResolvedValue({ data: result });

    await expect(getSpeakingPrompts()).resolves.toEqual(result);
    expect(mockedAPI).toHaveBeenCalledWith('GET', '/speaking');
  });
});
