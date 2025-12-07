import apiClient from './apiClient';

console.log('[FeedService] Initialized');

export const getFeed = (page?: number, limit?: number) =>
  apiClient.get('/feed', { params: { page, limit } });
