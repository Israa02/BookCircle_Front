"use client"

import Link from "next/link"
import Image from "next/image"
import type { Book } from "@/lib/types"
import { Tag } from "@/components/ui/tag"
import { Rating } from "@/components/ui/rating"
import { cn } from "@/lib/utils"

interface BookCardProps {
  book: Book
  size?: "sm" | "md" | "lg"
  className?: string
}

export function BookCard({ book, size = "md", className }: BookCardProps) {
  const sizes = {
    sm: {
      card: "p-3",
      image: "h-36",
      title: "text-sm",
      author: "text-xs",
    },
    md: {
      card: "p-4",
      image: "h-48",
      title: "text-base",
      author: "text-sm",
    },
    lg: {
      card: "p-5",
      image: "h-64",
      title: "text-lg",
      author: "text-base",
    },
  }

  const s = sizes[size]

  return (
    <Link
      href={`/book/${book.id}`}
      className={cn(
        "group block bg-card rounded-xl border border-border hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 focus-ring",
        s.card,
        className,
      )}
    >
      <div className={cn("relative w-full rounded-lg overflow-hidden mb-3 bg-muted", s.image)}>
        <Image
          src={book.cover || "/placeholder.svg"}
          alt={`Couverture de ${book.title}`}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>

      <h3
        className={cn(
          "font-semibold text-card-foreground line-clamp-2 group-hover:text-primary transition-colors",
          s.title,
        )}
      >
        {book.title}
      </h3>

      <p className={cn("text-muted-foreground mt-1", s.author)}>{book.author}</p>

      <div className="flex items-center justify-between mt-3">
        <Rating value={book.rating} readonly size="sm" />
        <span className="text-xs text-muted-foreground">({book.ratingsCount})</span>
      </div>

      <div className="flex flex-wrap gap-1.5 mt-3">
        {(book.genres || []).slice(0, 2).map((genre) => (
          <Tag key={genre} size="sm" variant="muted">
            {genre}
          </Tag>
        ))}
        {(book.genres?.length || 0) > 2 && (
          <Tag size="sm" variant="muted">
            +{(book.genres?.length || 0) - 2}
          </Tag>
        )}
      </div>
    </Link>
  )
}
