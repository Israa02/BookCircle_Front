"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { ProtectedRoute } from "@/components/protected-route"
import { Rating } from "@/components/ui/rating"
import { Tag } from "@/components/ui/tag"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { SearchInput } from "@/components/ui/search-input"
import type { Book } from "@/lib/types"
import { cn } from "@/lib/utils"
import { BookOpen, Plus, X, Check, Loader2 } from "lucide-react"
import Image from "next/image"
import { createRecommendation } from "@/lib/service/recommendationService"
import { useAuth } from "@/lib/auth-context"
import { getBooks } from "@/lib/service/bookService"
import { createBook } from "@/lib/service/bookService" // Ajoute cette fonction si nécessaire

const suggestedTags = [
  "Chef-d'œuvre",
  "Incontournable",
  "Coup de cœur",
  "Philosophique",
  "Émouvant",
  "Page-turner",
  "Poétique",
  "Accessible",
  "Complexe",
  "Classique",
]

export default function RecommendPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const preselectedBookId = searchParams.get("book")

  const [mode, setMode] = useState<"existing" | "new">("existing")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedBook, setSelectedBook] = useState<Book | null>(null)
  const [allBooks, setAllBooks] = useState<Book[]>([])
  const [isLoadingBooks, setIsLoadingBooks] = useState(true)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState("")
  const [tags, setTags] = useState<string[]>([])
  const [customTag, setCustomTag] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  const [newBook, setNewBook] = useState({
    title: "",
    author: "",
    year: "",
    genres: [] as string[],
    summary: "",
  })

  const { user, updateUser } = useAuth()

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const response = await getBooks()
        const books = response.data.data.books || []
        setAllBooks(books)

        if (preselectedBookId) {
          const found = books.find((b: Book) => b.id === preselectedBookId)
          if (found) setSelectedBook(found)
        }
      } catch (error) {
        console.error("Error fetching books:", error)
      } finally {
        setIsLoadingBooks(false)
      }
    }
    fetchBooks()
  }, [preselectedBookId])

  const filteredBooks = allBooks
    .filter(
      (book) =>
        book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.author.toLowerCase().includes(searchQuery.toLowerCase()),
    )
    .slice(0, 5)

  const handleAddTag = (tag: string) => {
    if (!tags.includes(tag) && tags.length < 5) setTags([...tags, tag])
  }

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag))
  }

  const handleAddCustomTag = () => {
    const trimmed = customTag.trim()
    if (trimmed && !tags.includes(trimmed) && tags.length < 5) {
      setTags([...tags, trimmed])
      setCustomTag("")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (rating === 0 || !comment.trim()) {
      console.error("Form validation failed:", { rating, comment })
      return
    }

    setIsSubmitting(true)

    try {
      let bookId = selectedBook?.id

      if (mode === "new") {
        // Créer le livre dans la base et récupérer l'ID
        const response = await createBook(newBook)
        // backend may return id in different shapes; try common paths
        bookId = response?.data?.data?.book?.id || response?.data?.id || response?.data?.data?.id || bookId
      }

      if (!bookId) throw new Error("Book ID missing!")

      const recResponse = await createRecommendation({ bookId, rating, comment })
      setIsSuccess(true)

      // Update local user counts so dashboard reflects the new recommendation immediately
      try {
        if (updateUser && user) {
          updateUser({ recommendationsCount: (user.recommendationsCount || 0) + 1 })
        }
      } catch (e) {
        // ignore if auth context not available here
      }

      setTimeout(() => router.push("/feed"), 2000)
    } catch (error) {
      console.error("Error creating recommendation:", error)
      setIsSubmitting(false)
    }
  }

  const isFormValid =
    (mode === "existing" ? !!selectedBook : !!newBook.title && !!newBook.author) &&
    rating > 0 &&
    comment.trim().length >= 50

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-16 flex flex-col items-center justify-center min-h-[60vh]">
          <div className="bg-success/20 rounded-full p-6 mb-6 animate-in zoom-in duration-300">
            <Check className="h-12 w-12 text-success" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Recommandation publiée !</h1>
          <p className="text-muted-foreground text-center">Merci pour votre contribution. Redirection en cours...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <ProtectedRoute>
        <main className="container mx-auto px-4 py-8 max-w-2xl">
          <h1 className="text-3xl font-bold text-foreground mb-2">Créer une recommandation</h1>
          <p className="text-muted-foreground mb-8">Partagez votre avis sur un livre avec la communauté</p>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Mode livre */}
            <div className="flex gap-4 p-1 bg-secondary rounded-lg">
              <button
                type="button"
                onClick={() => setMode("existing")}
                className={cn(
                  "flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors focus-ring",
                  mode === "existing"
                    ? "bg-background text-foreground shadow"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                Livre existant
              </button>
              <button
                type="button"
                onClick={() => setMode("new")}
                className={cn(
                  "flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors focus-ring",
                  mode === "new"
                    ? "bg-background text-foreground shadow"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                Nouveau livre
              </button>
            </div>

            {/* Existing Book */}
            {mode === "existing" && (
              <div className="space-y-4">
                <Label>Rechercher un livre</Label>
                {isLoadingBooks ? (
                  <div className="flex items-center justify-center p-8">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : selectedBook ? (
                  <div className="flex items-center gap-4 p-4 bg-card rounded-xl border border-primary">
                    <div className="relative h-20 w-14 rounded-lg overflow-hidden bg-muted">
                      <Image
                        src={selectedBook.cover || "/placeholder.svg"}
                        alt={selectedBook.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-card-foreground">{selectedBook.title}</h3>
                      <p className="text-sm text-muted-foreground">{selectedBook.author}</p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setSelectedBook(null)}
                      aria-label="Changer de livre"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <SearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Titre ou auteur..." />
                    {searchQuery && filteredBooks.length > 0 && (
                      <div className="bg-card border border-border rounded-xl overflow-hidden">
                        {filteredBooks.map((book) => (
                          <button
                            key={book.id}
                            type="button"
                            onClick={() => {
                              setSelectedBook(book)
                              setSearchQuery("")
                            }}
                            className="w-full flex items-center gap-3 p-3 hover:bg-secondary transition-colors text-left focus-ring"
                          >
                            <div className="relative h-12 w-8 rounded overflow-hidden bg-muted shrink-0">
                              <Image src={book.cover || "/placeholder.svg"} alt={book.title} fill className="object-cover" />
                            </div>
                            <div>
                              <p className="font-medium text-card-foreground text-sm">{book.title}</p>
                              <p className="text-xs text-muted-foreground">{book.author}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* New Book Form */}
            {mode === "new" && (
              <div className="space-y-4 p-4 bg-card rounded-xl border border-border">
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen className="h-5 w-5 text-primary" />
                  <span className="font-medium text-card-foreground">Nouveau livre</span>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Titre *</Label>
                    <Input
                      id="title"
                      value={newBook.title}
                      onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                      placeholder="Titre du livre"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="author">Auteur *</Label>
                    <Input
                      id="author"
                      value={newBook.author}
                      onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
                      placeholder="Nom de l'auteur"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="year">Année de publication</Label>
                  <Input
                    id="year"
                    type="number"
                    value={newBook.year}
                    onChange={(e) => setNewBook({ ...newBook, year: e.target.value })}
                    placeholder="Ex: 2024"
                    min="1000"
                    max={new Date().getFullYear()}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="summary">Résumé (optionnel)</Label>
                  <Textarea
                    id="summary"
                    value={newBook.summary}
                    onChange={(e) => setNewBook({ ...newBook, summary: e.target.value })}
                    placeholder="Bref résumé du livre..."
                    rows={3}
                  />
                </div>
              </div>
            )}

            {/* Rating */}
            <div className="space-y-3">
              <Label>Votre note *</Label>
              <div className="flex items-center gap-4">
                <Rating value={rating} onChange={setRating} size="lg" />
                <span className="text-muted-foreground">{rating > 0 ? `${rating}/5` : "Sélectionnez une note"}</span>
              </div>
            </div>

            {/* Comment */}
            <div className="space-y-2">
              <Label htmlFor="comment">
                Votre recommandation * <span className="text-muted-foreground font-normal">(min. 50 caractères)</span>
              </Label>
              <Textarea
                id="comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Pourquoi recommandez-vous ce livre ? Qu'est-ce qui vous a marqué ?"
                rows={5}
                required
                minLength={50}
              />
              <p className={cn("text-sm", comment.length >= 50 ? "text-success" : "text-muted-foreground")}>
                {comment.length}/50 caractères minimum
              </p>
            </div>

            {/* Tags */}
            <div className="space-y-3">
              <Label>Tags (optionnel, max 5)</Label>

              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <Tag key={tag} variant="primary" removable onRemove={() => handleRemoveTag(tag)}>
                      {tag}
                    </Tag>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {suggestedTags
                  .filter((tag) => !tags.includes(tag))
                  .slice(0, 6)
                  .map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleAddTag(tag)}
                      disabled={tags.length >= 5}
                      className="px-3 py-1 text-sm bg-secondary text-secondary-foreground rounded-full hover:bg-secondary/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-ring"
                    >
                      + {tag}
                    </button>
                  ))}
              </div>

              <div className="flex gap-2">
                <Input
                  value={customTag}
                  onChange={(e) => setCustomTag(e.target.value)}
                  placeholder="Ajouter un tag personnalisé..."
                  disabled={tags.length >= 5}
                  onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), handleAddCustomTag())}
                />
                <Button type="button" variant="outline" onClick={handleAddCustomTag} disabled={!customTag.trim() || tags.length >= 5}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Submit */}
            <div className="flex gap-4 pt-4">
              <Button type="submit" size="lg" className="flex-1" disabled={!isFormValid || isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Publier la recommandation
              </Button>
              <Button type="button" variant="outline" size="lg" onClick={() => router.back()}>
                Annuler
              </Button>
            </div>
          </form>
        </main>
      </ProtectedRoute>
    </div>
  )
}
