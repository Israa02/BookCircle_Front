"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { RecommendationCard } from "@/components/recommendation-card"
import { CommentBox } from "@/components/comment-box"
import { Rating } from "@/components/ui/rating"
import { Tag } from "@/components/ui/tag"
import { Button } from "@/components/ui/button"
import { BookCardSkeleton } from "@/components/ui/skeleton-loader"
import type { Book, Recommendation, Comment } from "@/lib/types"
import { ArrowLeft, Bookmark, Share2, PlusCircle, BookOpen, Calendar, User } from "lucide-react"
import { getBookById } from "@/lib/service/bookService"
import { getRecommendations } from "@/lib/service/recommendationService"
import { getBookmarks, addBookmark, removeBookmark } from "@/lib/service/bookmarkService"

export default function BookDetailPage() {
  const params = useParams()
  const bookId = (Array.isArray(params?.id) ? params.id[0] : params?.id) || ""

  const [book, setBook] = useState<Book | null>(null)
  const [bookRecommendations, setBookRecommendations] = useState<Recommendation[]>([])
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)

  // Fetch book, recommendations and bookmarks
  useEffect(() => {
    if (!bookId) return

    const fetchData = async () => {
      try {
        setLoading(true)

        // 1️⃣ Fetch book details
        const bookResponse = await getBookById(bookId)
        const fetchedBook: Book = bookResponse.data.data.book
        setBook(fetchedBook)

        // 2️⃣ Fetch all recommendations and filter by book
        const recResponse = await getRecommendations()
        const fetchedRecs: Recommendation[] = recResponse.data.data.recommendations || []
        const filteredRecs = fetchedRecs.filter((r) => r.book?.id === bookId)
        setBookRecommendations(filteredRecs)

        // 3️⃣ Fetch bookmarks to check if this book is bookmarked
        const bookmarkResponse = await getBookmarks()
        const bookmarkedIds: string[] = bookmarkResponse.data.data.map((b: any) => b.bookId)
        setIsBookmarked(bookmarkedIds.includes(String(bookId)))

        // 4️⃣ Collect all comments from recommendations (initialize empty)
        setComments([])
      } catch (error) {
        console.error("Error fetching book data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [bookId])

  const handleAddComment = (content: string) => {
    const newComment: Comment = {
      id: Date.now().toString(),
      user: { id: "current", name: "Vous", avatar: "/diverse-avatars.png" },
      content,
      createdAt: new Date().toISOString(),
      likesCount: 0,
      isLiked: false,
    }
    setComments([newComment, ...comments])
  }

  const handleBookmarkToggle = async () => {
    if (!book) return
    try {
      if (isBookmarked) {
        await removeBookmark(book.id)
        setIsBookmarked(false)
      } else {
        await addBookmark(book.id)
        setIsBookmarked(true)
      }
    } catch (error) {
      console.error("Error toggling bookmark:", error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="grid md:grid-cols-[300px_1fr] gap-8">
            <BookCardSkeleton />
            <div className="space-y-4">
              <BookCardSkeleton />
              <BookCardSkeleton />
              <BookCardSkeleton />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!book) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Livre introuvable.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 py-8">
        {/* Back button */}
        <Button variant="ghost" asChild className="mb-6 -ml-2">
          <Link href="/explore">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour à l'exploration
          </Link>
        </Button>

        {/* Book Header */}
        <div className="grid md:grid-cols-[300px_1fr] gap-8 mb-12">
          {/* Cover */}
          <div className="relative aspect-2/3 rounded-xl overflow-hidden bg-muted shadow-2xl">
            <Image
              src={book.cover || "/placeholder.svg"}
              alt={`Couverture de ${book.title}`}
              fill
              className="object-cover"
              priority
            />
          </div>

          {/* Info */}
          <div className="flex flex-col">
            <div className="flex flex-wrap gap-2 mb-4">
              {book.genres?.map((genre) => (
                <Tag key={genre} variant="primary">
                  {genre}
                </Tag>
              ))}
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-foreground text-balance">{book.title}</h1>
            <p className="text-xl text-muted-foreground mt-2">{book.author}</p>

            <div className="flex items-center gap-4 mt-4">
              <Rating value={book.rating} readonly showValue size="lg" />
              <span className="text-muted-foreground">({book.ratingsCount || 0} avis)</span>
            </div>

            <div className="flex flex-wrap gap-6 mt-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>{book.year}</span>
              </div>
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>{book.author}</span>
              </div>
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                <span>{bookRecommendations.length} recommandations</span>
              </div>
            </div>

            <p className="mt-6 text-foreground leading-relaxed">{book.summary}</p>

            {/* Actions */}
            <div className="flex flex-wrap gap-3 mt-8">
              <Button asChild>
                <Link href={`/recommend?book=${book.id}`}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Recommander ce livre
                </Link>
              </Button>
              <Button
                variant="outline"
                onClick={handleBookmarkToggle}
                className={isBookmarked ? "text-accent border-accent" : ""}
              >
                <Bookmark className={`mr-2 h-4 w-4 ${isBookmarked ? "fill-current" : ""}`} />
                {isBookmarked ? "Enregistré" : "Enregistrer"}
              </Button>
              <Button variant="outline">
                <Share2 className="mr-2 h-4 w-4" />
                Partager
              </Button>
            </div>
          </div>
        </div>

        {/* Recommendations Section */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-6">Recommandations de la communauté</h2>
          {bookRecommendations.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-6">
              {bookRecommendations.map((rec) => (
                <RecommendationCard key={rec.id} recommendation={rec} showBook={false} />
              ))}
            </div>
          ) : (
            <div className="bg-card rounded-xl border border-border p-8 text-center">
              <p className="text-muted-foreground mb-4">Aucune recommandation pour ce livre. Soyez le premier !</p>
              <Button asChild>
                <Link href={`/recommend?book=${book.id}`}>Écrire une recommandation</Link>
              </Button>
            </div>
          )}
        </section>

        {/* Comments Section */}
        <section>
          <h2 className="text-2xl font-bold text-foreground mb-6">Commentaires ({comments.length})</h2>
          <div className="bg-card rounded-xl border border-border p-6">
            <CommentBox comments={comments} onAddComment={handleAddComment} />
          </div>
        </section>
      </main>
    </div>
  )
}
