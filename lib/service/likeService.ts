import apiClient from './apiClient';

const basePath = '/likes';
console.log('[LikeService] Route:', basePath);

export const toggleLike = (itemId: string) => apiClient.post(`${basePath}/toggle`, { itemId });
export const checkLike = (itemId: string) => apiClient.get(`${basePath}/check`, { params: { itemId } });
export const getLikes = () => apiClient.get(`${basePath}`);
