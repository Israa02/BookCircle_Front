"use client"

import { cn } from "@/lib/utils"
import Image from "next/image"

interface CustomAvatarProps {
  src?: string
  alt: string
  fallback?: string
  size?: "xs" | "sm" | "md" | "lg" | "xl"
  className?: string
}

export function CustomAvatar({ src, alt, fallback, size = "md", className }: CustomAvatarProps) {
  const sizes = {
    xs: "h-6 w-6 text-xs",
    sm: "h-8 w-8 text-sm",
    md: "h-10 w-10 text-base",
    lg: "h-14 w-14 text-lg",
    xl: "h-20 w-20 text-xl",
  }

  const initials =
    fallback ||
    alt
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase()

  return (
    <div
      className={cn(
        "relative rounded-full overflow-hidden bg-primary/20 flex items-center justify-center font-medium text-primary shrink-0",
        sizes[size],
        className,
      )}
    >
      {src ? (
        <Image src={src || "/placeholder.svg"} alt={alt} fill className="object-cover" />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  )
}
