import apiClient from './apiClient';

const basePath = '/recommendations';
console.log('[RecommendationService] Route:', basePath);

// Default book and user objects for fallback
const defaultBook = {
  id: '',
  title: 'Livre indisponible',
  author: 'Auteur inconnu',
  cover: '/placeholder.svg',
  summary: '',
  genres: [],
  year: 0,
  rating: 0,
  ratingsCount: 0,
};

const defaultUser = {
  id: '',
  name: 'Utilisateur inconnu',
  avatar: undefined,
};

// Transform recommendation data to ensure all required fields exist
const transformRecommendation = (rec: any, index: number) => {
  // Map user's _id to id if not present
  const transformedUser = rec.user ? {
    ...rec.user,
    id: rec.user._id || rec.user.id
  } : defaultUser;

  // Map book's _id to id if not present
  const transformedBook = rec.book ? {
    ...rec.book,
    id: rec.book._id || rec.book.id,
    genres: rec.book.genres || [],
    rating: rec.book.rating || 0,
    ratingsCount: rec.book.ratingsCount || 0,
    cover: rec.book.cover || '/placeholder.svg'
  } : defaultBook;

  return {
    ...rec,
    id: rec._id || rec.id || `rec-${Date.now()}-${index}`,
    user: transformedUser,
    book: transformedBook,
    tags: rec.tags || [],
    likesCount: rec.likesCount || 0,
    commentsCount: rec.commentsCount || 0,
    isLiked: rec.isLiked || false,
    isBookmarked: rec.isBookmarked || false,
    createdAt: rec.createdAt || new Date().toISOString(),
  };
};

export const getRecommendations = (page?: number, limit?: number) =>
  apiClient.get(`${basePath}`, { params: { page, limit } }).then(response => {
    if (response.data.data?.recommendations) {
      response.data.data.recommendations = response.data.data.recommendations.map(
        (rec: any, index: number) => transformRecommendation(rec, index)
      );
    }
    return response;
  });

export const getRecommendationById = (id: string) =>
  apiClient.get(`${basePath}/${id}`).then(response => {
    if (response.data.data) {
      response.data.data = transformRecommendation(response.data.data, 0);
    }
    return response;
  });

export const createRecommendation = (data: any) => 
  apiClient.post(`${basePath}`, data).then(response => {
    if (response.data.data?.recommendation) {
      response.data.data.recommendation = transformRecommendation(response.data.data.recommendation, 0);
    }
    return response;
  });

export const updateRecommendation = (id: string, data: any) => apiClient.put(`${basePath}/${id}`, data);
export const deleteRecommendation = (id: string) => apiClient.delete(`${basePath}/${id}`);
