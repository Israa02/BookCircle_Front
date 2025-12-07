"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { Star } from "lucide-react"

interface RatingProps {
  value: number
  onChange?: (value: number) => void
  readonly?: boolean
  size?: "sm" | "md" | "lg"
  showValue?: boolean
  className?: string
}

export function Rating({ value, onChange, readonly = false, size = "md", showValue = false, className }: RatingProps) {
  const [hoverValue, setHoverValue] = useState(0)

  const sizes = {
    sm: "h-4 w-4",
    md: "h-5 w-5",
    lg: "h-6 w-6",
  }

  const gaps = {
    sm: "gap-0.5",
    md: "gap-1",
    lg: "gap-1.5",
  }

  return (
    <div className={cn("flex items-center", gaps[size], className)}>
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = star <= (hoverValue || value)
        return (
          <button
            key={star}
            type="button"
            disabled={readonly}
            onClick={() => onChange?.(star)}
            onMouseEnter={() => !readonly && setHoverValue(star)}
            onMouseLeave={() => setHoverValue(0)}
            className={cn(
              "transition-colors focus-ring rounded",
              readonly ? "cursor-default" : "cursor-pointer hover:scale-110 transition-transform",
            )}
            aria-label={`${star} étoile${star > 1 ? "s" : ""}`}
          >
            <Star
              className={cn(
                sizes[size],
                isFilled ? "fill-rating text-rating" : "fill-transparent text-muted-foreground/40",
              )}
            />
          </button>
        )
      })}
      {showValue && <span className="ml-1.5 text-sm font-medium text-muted-foreground">{value.toFixed(1)}</span>}
    </div>
  )
}
