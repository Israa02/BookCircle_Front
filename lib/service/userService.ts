import apiClient from './apiClient';

const basePath = '/users';
console.log('[UserService] Route:', basePath);

export const getUsers = (page?: number, limit?: number) =>
  apiClient.get(`${basePath}`, { params: { page, limit } });

export const getUserById = (id: string) => apiClient.get(`${basePath}/${id}`);

export const updateUser = (id: string, data: any) => apiClient.put(`${basePath}/${id}`, data);

export const deleteUser = (id: string) => apiClient.delete(`${basePath}/${id}`);
