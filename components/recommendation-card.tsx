"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import type { Recommendation } from "@/lib/types"
import { useAuth } from "@/lib/auth-context"
import { CustomAvatar } from "@/components/ui/custom-avatar"
import { Tag } from "@/components/ui/tag"
import { Rating } from "@/components/ui/rating"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Heart, MessageCircle, Bookmark, Share2 } from "lucide-react"

interface RecommendationCardProps {
  recommendation: Recommendation
  showBook?: boolean
  className?: string
}

export function RecommendationCard({ recommendation, showBook = true, className }: RecommendationCardProps) {
  const { isAuthenticated } = useAuth()

  // Safe fallbacks to prevent runtime errors when backend returns incomplete data
  const safeRec = recommendation || ({} as any)
  const user = safeRec.user || { id: "", name: "Utilisateur inconnu", avatar: undefined }
  const book = safeRec.book || {
    id: "",
    title: "Livre indisponible",
    author: "Auteur inconnu",
    cover: "/placeholder.svg",
    summary: "",
    genres: [],
    year: 0,
    rating: 0,
    ratingsCount: 0,
  }

  const [isLiked, setIsLiked] = useState(!!safeRec.isLiked)
  const [likesCount, setLikesCount] = useState(safeRec.likesCount || 0)
  const [isBookmarked, setIsBookmarked] = useState(!!safeRec.isBookmarked)

  const handleLike = () => {
    if (!isAuthenticated) return
    setIsLiked(!isLiked)
    setLikesCount(isLiked ? likesCount - 1 : likesCount + 1)
  }

  const handleBookmark = () => {
    if (!isAuthenticated) return
    setIsBookmarked(!isBookmarked)
  }

  const timeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    if (days === 0) return "Aujourd'hui"
    if (days === 1) return "Hier"
    if (days < 7) return `Il y a ${days} jours`
    return date.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })
  }

  return (
    <article
      className={cn("bg-card rounded-xl border border-border p-5 transition-all hover:border-primary/30", className)}
    >
      {/* Header with user info */}
      <div className="flex items-center gap-3 mb-4">
        {user.id ? (
          <Link href={`/user/${user.id}`} className="focus-ring rounded-full">
            <CustomAvatar src={user.avatar} alt={user.name} size="md" />
          </Link>
        ) : (
          <div className="focus-ring rounded-full">
            <CustomAvatar src={user.avatar} alt={user.name} size="md" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          {user.id ? (
            <Link
              href={`/user/${user.id}`}
              className="font-medium text-card-foreground hover:text-primary transition-colors focus-ring rounded"
            >
              {user.name}
            </Link>
          ) : (
            <div className="font-medium text-card-foreground">{user.name}</div>
          )}
          <p className="text-sm text-muted-foreground">{timeAgo(safeRec.createdAt || new Date().toISOString())}</p>
        </div>
        <Rating value={safeRec.rating || 0} readonly size="sm" />
      </div>

      {/* Book info */}
      {showBook && (
        <div className="flex gap-4 mb-4 group focus-ring rounded-lg">
          {book.id ? (
            <Link href={`/book/${book.id}`} className="relative h-28 w-20 rounded-lg overflow-hidden bg-muted shrink-0">
              <Image
                src={book.cover || "/placeholder.svg"}
                alt={`Couverture de ${book.title}`}
                fill
                className="object-cover group-hover:scale-105 transition-transform"
              />
            </Link>
          ) : (
            <div className="relative h-28 w-20 rounded-lg overflow-hidden bg-muted shrink-0">
              <Image src={book.cover || "/placeholder.svg"} alt={book.title} fill className="object-cover" />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-card-foreground group-hover:text-primary transition-colors line-clamp-2">
              {book.title}
            </h3>
            <p className="text-sm text-muted-foreground mt-0.5">{book.author}</p>
            <p className="text-xs text-muted-foreground mt-1">{book.year}</p>
          </div>
        </div>
      )}

      {/* Comment */}
      <p className="text-card-foreground leading-relaxed mb-4">{recommendation.comment}</p>

      {/* Tags */}
      {(safeRec.tags || []).length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {(safeRec.tags || []).map((tag: string) => (
            <Tag key={tag} size="sm" variant="primary">
              {tag}
            </Tag>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-1 pt-3 border-t border-border">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLike}
          className={cn("gap-2 text-muted-foreground", isLiked && "text-destructive")}
          aria-label={isLiked ? "Retirer le like" : "Aimer"}
        >
          <Heart className={cn("h-4 w-4", isLiked && "fill-current")} />
          <span>{likesCount}</span>
        </Button>

        <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground" aria-label="Commenter">
          <MessageCircle className="h-4 w-4" />
          <span>{safeRec.commentsCount || 0}</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleBookmark}
          className={cn("gap-2 text-muted-foreground", isBookmarked && "text-accent")}
          aria-label={isBookmarked ? "Retirer des favoris" : "Ajouter aux favoris"}
        >
          <Bookmark className={cn("h-4 w-4", isBookmarked && "fill-current")} />
        </Button>

        <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground ml-auto" aria-label="Partager">
          <Share2 className="h-4 w-4" />
        </Button>
      </div>
    </article>
  )
}
