import apiClient from './apiClient';
const basePath = '/bookmarks';
console.log('[BookmarkService] Initialized with route:', basePath);

export const getBookmarks = () => {
  console.log('[BookmarkService] GET /');
  return apiClient.get(`${basePath}`);
};

export const addBookmark = (bookId: string) => {
  console.log('[BookmarkService] POST /');
  return apiClient.post(`${basePath}`, { bookId });
};

export const removeBookmark = (bookId: string) => {
  console.log('[BookmarkService] DELETE /:bookId');
  return apiClient.delete(`${basePath}/${bookId}`);
};
