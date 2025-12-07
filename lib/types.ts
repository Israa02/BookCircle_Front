export interface Book {
  id: string
  title: string
  author: string
  cover: string
  summary: string
  genres: string[]
  year: number
  rating: number
  ratingsCount: number
  isbn?: string
}

export interface Recommendation {
  id: string
  book: Book
  user: {
    id: string
    name: string
    avatar?: string
  }
  rating: number
  comment: string
  tags: string[]
  likesCount: number
  commentsCount: number
  isLiked?: boolean
  isBookmarked?: boolean
  createdAt: string
}

export interface Comment {
  id: string
  user: {
    id: string
    name: string
    avatar?: string
  }
  content: string
  createdAt: string
  likesCount: number
  isLiked?: boolean
}

export interface UserProfile {
  id: string
  name: string
  email: string
  avatar?: string
  bio?: string
  location?: string
  website?: string
  joinedAt: string
  followersCount: number
  followingCount: number
  recommendationsCount: number
  isFollowing?: boolean
  recommendations: Recommendation[]
}

export interface FeedActivity {
  id: string
  type: "recommendation" | "like" | "comment" | "follow"
  user: {
    id: string
    name: string
    avatar?: string
  }
  target?: {
    type: "book" | "recommendation" | "user"
    id: string
    title?: string
    name?: string
  }
  recommendation?: Recommendation
  createdAt: string
}
