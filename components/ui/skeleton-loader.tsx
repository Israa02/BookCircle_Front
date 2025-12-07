import { cn } from "@/lib/utils"

interface SkeletonLoaderProps {
  className?: string
}

export function SkeletonLoader({ className }: SkeletonLoaderProps) {
  return <div className={cn("animate-pulse rounded-lg bg-muted", className)} />
}

export function BookCardSkeleton() {
  return (
    <div className="bg-card rounded-xl p-4 space-y-3">
      <SkeletonLoader className="aspect-[2/3] w-full rounded-lg" />
      <SkeletonLoader className="h-5 w-3/4" />
      <SkeletonLoader className="h-4 w-1/2" />
      <div className="flex gap-2">
        <SkeletonLoader className="h-6 w-16 rounded-full" />
        <SkeletonLoader className="h-6 w-16 rounded-full" />
      </div>
    </div>
  )
}

export function RecommendationCardSkeleton() {
  return (
    <div className="bg-card rounded-xl p-6 space-y-4">
      <div className="flex gap-4">
        <SkeletonLoader className="h-10 w-10 rounded-full" />
        <div className="flex-1 space-y-2">
          <SkeletonLoader className="h-4 w-32" />
          <SkeletonLoader className="h-3 w-24" />
        </div>
      </div>
      <div className="flex gap-4">
        <SkeletonLoader className="h-32 w-24 rounded-lg" />
        <div className="flex-1 space-y-2">
          <SkeletonLoader className="h-5 w-3/4" />
          <SkeletonLoader className="h-4 w-1/2" />
          <SkeletonLoader className="h-4 w-full" />
          <SkeletonLoader className="h-4 w-full" />
        </div>
      </div>
    </div>
  )
}
