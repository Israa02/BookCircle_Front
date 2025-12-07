import apiClient from './apiClient';

const basePath = '/follows';
console.log('[FollowService] Route:', basePath);

export const followUser = (userId: string) => apiClient.post(`${basePath}`, { userId });
export const unfollowUser = (userId: string) => apiClient.delete(`${basePath}/${userId}`);
export const getFollowers = (userId: string) => apiClient.get(`${basePath}/${userId}/followers`);
export const getFollowing = (userId: string) => apiClient.get(`${basePath}/${userId}/following`);
export const checkFollow = (userId: string) => apiClient.get(`${basePath}/${userId}/check`);
