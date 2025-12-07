"use client"

import type React from "react"

import { useState } from "react"
import type { Comment } from "@/lib/types"
import { useAuth } from "@/lib/auth-context"
import { CustomAvatar } from "@/components/ui/custom-avatar"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { Send } from "lucide-react"

interface CommentItemProps {
  comment: Comment
}

function CommentItem({ comment }: CommentItemProps) {
  const [isLiked, setIsLiked] = useState(comment.isLiked)
  const [likesCount, setLikesCount] = useState(comment.likesCount)

  const handleLike = () => {
    setIsLiked(!isLiked)
    setLikesCount(isLiked ? likesCount - 1 : likesCount + 1)
  }

  const timeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    if (hours < 1) return "À l'instant"
    if (hours < 24) return `Il y a ${hours}h`
    const days = Math.floor(hours / 24)
    if (days === 1) return "Hier"
    return `Il y a ${days}j`
  }

  return (
    <div className="flex gap-3">
      <CustomAvatar src={comment.user.avatar} alt={comment.user.name} size="sm" />
      <div className="flex-1">
        <div className="bg-secondary rounded-xl px-4 py-3">
          <p className="font-medium text-sm text-secondary-foreground">{comment.user.name}</p>
          <p className="text-sm text-secondary-foreground/90 mt-1">{comment.content}</p>
        </div>
        <div className="flex items-center gap-4 mt-1.5 px-2">
          <span className="text-xs text-muted-foreground">{timeAgo(comment.createdAt)}</span>
          <button
            onClick={handleLike}
            className={cn(
              "text-xs font-medium transition-colors focus-ring rounded",
              isLiked ? "text-destructive" : "text-muted-foreground hover:text-foreground",
            )}
          >
            J'aime {likesCount > 0 && `(${likesCount})`}
          </button>
          <button className="text-xs text-muted-foreground hover:text-foreground transition-colors focus-ring rounded font-medium">
            Répondre
          </button>
        </div>
      </div>
    </div>
  )
}

interface CommentBoxProps {
  comments: Comment[]
  onAddComment?: (content: string) => void
  className?: string
}

export function CommentBox({ comments, onAddComment, className }: CommentBoxProps) {
  const { user, isAuthenticated } = useAuth()
  const [newComment, setNewComment] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim() || !onAddComment) return

    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 500))
    onAddComment(newComment)
    setNewComment("")
    setIsSubmitting(false)
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Comment input */}
      {isAuthenticated && (
        <form onSubmit={handleSubmit} className="flex gap-3">
          <CustomAvatar src={user?.avatar} alt={user?.name || "Vous"} size="sm" />
          <div className="flex-1 flex gap-2">
            <Textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Ajouter un commentaire..."
              className="min-h-[44px] max-h-32 resize-none"
              rows={1}
            />
            <Button
              type="submit"
              size="icon"
              disabled={!newComment.trim() || isSubmitting}
              aria-label="Envoyer le commentaire"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>
      )}

      {/* Comments list */}
      <div className="space-y-4">
        {comments.map((comment) => (
          <CommentItem key={comment.id} comment={comment} />
        ))}
      </div>

      {comments.length === 0 && (
        <p className="text-center text-sm text-muted-foreground py-4">
          Aucun commentaire pour le moment. Soyez le premier à commenter !
        </p>
      )}
    </div>
  )
}
