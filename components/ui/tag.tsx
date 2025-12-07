"use client"

import type React from "react"

import { cn } from "@/lib/utils"
import { X } from "lucide-react"

interface TagProps {
  children: React.ReactNode
  variant?: "default" | "primary" | "accent" | "muted"
  size?: "sm" | "md" | "lg"
  removable?: boolean
  onRemove?: () => void
  className?: string
}

export function Tag({ children, variant = "default", size = "md", removable = false, onRemove, className }: TagProps) {
  const variants = {
    default: "bg-secondary text-secondary-foreground",
    primary: "bg-primary/20 text-primary",
    accent: "bg-accent/20 text-accent",
    muted: "bg-muted text-muted-foreground",
  }

  const sizes = {
    sm: "text-xs px-2 py-0.5 gap-1",
    md: "text-sm px-2.5 py-1 gap-1.5",
    lg: "text-base px-3 py-1.5 gap-2",
  }

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-medium transition-colors",
        variants[variant],
        sizes[size],
        className,
      )}
    >
      {children}
      {removable && onRemove && (
        <button
          onClick={onRemove}
          className="hover:bg-foreground/10 rounded-full p-0.5 transition-colors focus-ring"
          aria-label="Supprimer"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </span>
  )
}
