import apiClient from './apiClient';

const basePath = '/books';
console.log('[BookService] Initialized with route:', basePath);

// Transform MongoDB _id to id and ensure all required fields
const transformBooks = (books: any[]) => {
  return books.map(book => ({
    ...book,
    id: book._id || book.id,
    genres: book.genres || [],
    rating: book.rating || 0,
    ratingsCount: book.ratingsCount || 0,
    cover: book.cover || '/placeholder.svg'
  }));
};

export const getBooks = (page?: number, limit?: number) => {
  console.log('[BookService] GET /');
  return apiClient.get(`${basePath}`, { params: { page, limit } }).then(response => {
    if (response.data.data?.books) {
      response.data.data.books = transformBooks(response.data.data.books);
    }
    return response;
  });
};

export const getBookById = (id: string) => {
  console.log('[BookService] GET /:id');
  return apiClient.get(`${basePath}/${id}`).then(response => {
    if (response.data.data?.book) {
      response.data.data.book = {
        ...response.data.data.book,
        id: response.data.data.book._id || response.data.data.book.id,
        genres: response.data.data.book.genres || [],
        rating: response.data.data.book.rating || 0,
        ratingsCount: response.data.data.book.ratingsCount || 0,
        cover: response.data.data.book.cover || '/placeholder.svg'
      };
    }
    return response;
  });
};

export const createBook = (data: any) => {
  console.log('[BookService] POST /');
  return apiClient.post(`${basePath}`, data).then(response => {
    const book = response.data?.data?.book;
    if (book) {
      const transformed = {
        ...book,
        id: book._id || book.id,
        genres: book.genres || [],
        rating: book.rating || 0,
        ratingsCount: book.ratingsCount || 0,
        cover: book.cover || '/placeholder.svg'
      };
      if (!response.data) response.data = {} as any;
      if (!response.data.data) response.data.data = {} as any;
      response.data.data.book = transformed;
      return response;
    }
    return response;
  });
};

export const updateBook = (id: string, data: any) => {
  console.log('[BookService] PUT /:id');
  return apiClient.put(`${basePath}/${id}`, data);
};

export const deleteBook = (id: string) => {
  console.log('[BookService] DELETE /:id');
  return apiClient.delete(`${basePath}/${id}`);
};
