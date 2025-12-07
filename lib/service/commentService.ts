import apiClient from './apiClient';

const basePath = '/comments';
console.log('[CommentService] Initialized:', basePath);

export const getComments = () => apiClient.get(`${basePath}`);
export const getCommentById = (id: string) => apiClient.get(`${basePath}/${id}`);
export const createComment = (data: any) => apiClient.post(`${basePath}`, data);
export const updateComment = (id: string, data: any) => apiClient.put(`${basePath}/${id}`, data);
export const deleteComment = (id: string) => apiClient.delete(`${basePath}/${id}`);
