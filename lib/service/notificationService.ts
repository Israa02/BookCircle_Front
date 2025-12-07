import apiClient from './apiClient';

const basePath = '/notifications';
console.log('[NotificationService] Route:', basePath);

export const getNotifications = () => apiClient.get(`${basePath}`);
export const markAsRead = (id: string) => apiClient.put(`${basePath}/${id}/read`);
export const markAllAsRead = () => apiClient.put(`${basePath}/read-all`);
export const deleteNotification = (id: string) => apiClient.delete(`${basePath}/${id}`);
