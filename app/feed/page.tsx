"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { RecommendationCard } from "@/components/recommendation-card"
import { CustomAvatar } from "@/components/ui/custom-avatar"
import { Button } from "@/components/ui/button"
import { RecommendationCardSkeleton } from "@/components/ui/skeleton-loader"
import type { FeedActivity } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Heart, MessageCircle, UserPlus, BookOpen, RefreshCw } from "lucide-react"
import { getFeed } from "@/lib/service/feedService"

function ActivityItem({ activity }: { activity: FeedActivity }) {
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

  const getActivityIcon = () => {
    switch (activity.type) {
      case "like":
        return <Heart className="h-4 w-4 text-destructive" />
      case "comment":
        return <MessageCircle className="h-4 w-4 text-primary" />
      case "follow":
        return <UserPlus className="h-4 w-4 text-success" />
      default:
        return <BookOpen className="h-4 w-4 text-accent" />
    }
  }

  const getActivityText = () => {
    switch (activity.type) {
      case "like":
        return (
          <>
            a aimé la recommandation de{" "}
            <Link href={`/book/${activity.target?.id}`} className="font-medium text-foreground hover:text-primary">
              {activity.target?.title}
            </Link>
          </>
        )
      case "comment":
        return (
          <>
            a commenté sur{" "}
            <Link href={`/book/${activity.target?.id}`} className="font-medium text-foreground hover:text-primary">
              {activity.target?.title}
            </Link>
          </>
        )
      case "follow":
        return (
          <>
            a commencé à suivre{" "}
            <Link href={`/user/${activity.target?.id}`} className="font-medium text-foreground hover:text-primary">
              {activity.target?.name}
            </Link>
          </>
        )
      default:
        return "a publié une nouvelle recommandation"
    }
  }

  if (activity.type === "recommendation" && activity.recommendation) {
    return <RecommendationCard recommendation={activity.recommendation} />
  }

  return (
    <div className="flex items-start gap-3 p-4 bg-card rounded-xl border border-border">
      <Link href={`/user/${activity.user.id}`}>
        <CustomAvatar src={activity.user.avatar} alt={activity.user.name} size="sm" />
      </Link>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-muted-foreground">
          <Link href={`/user/${activity.user.id}`} className="font-medium text-foreground hover:text-primary">
            {activity.user.name}
          </Link>{" "}
          {getActivityText()}
        </p>
        <p className="text-xs text-muted-foreground mt-1">{timeAgo(activity.createdAt)}</p>
      </div>
      <div className="shrink-0">{getActivityIcon()}</div>
    </div>
  )
}

export default function FeedPage() {
  const [filter, setFilter] = useState<"all" | "recommendations" | "activity">("all")
  const [activities, setActivities] = useState<FeedActivity[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const fetchFeed = async () => {
    try {
      setIsLoading(true)
      const response = await getFeed()
      setActivities(response.data.data.feed || [])
    } catch (error) {
      console.error("Erreur lors de la récupération du fil :", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchFeed()
  }, [])

  const filteredActivities = activities.filter((activity) => {
    if (filter === "all") return true
    if (filter === "recommendations") return activity.type === "recommendation"
    return activity.type !== "recommendation"
  })

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await fetchFeed()
    setIsRefreshing(false)
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground">Fil d'actualité</h1>
              <p className="text-muted-foreground mt-1">Découvrez les dernières activités de la communauté</p>
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={handleRefresh}
              disabled={isRefreshing}
              aria-label="Actualiser"
            >
              <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
            </Button>
          </div>

          {/* Filters */}
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {[
              { id: "all" as const, label: "Tout" },
              { id: "recommendations" as const, label: "Recommandations" },
              { id: "activity" as const, label: "Activité" },
            ].map((option) => (
              <button
                key={option.id}
                onClick={() => setFilter(option.id)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap focus-ring",
                  filter === option.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>

          {/* Feed */}
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <RecommendationCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredActivities.map((activity) => (
                <ActivityItem key={activity.id} activity={activity} />
              ))}
            </div>
          )}

          {filteredActivities.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Aucune activité à afficher pour le moment.</p>
              <Button variant="link" asChild className="mt-2">
                <Link href="/explore">Découvrir des livres</Link>
              </Button>
            </div>
          )}

          {/* Load more */}
          {filteredActivities.length > 0 && (
            <div className="text-center mt-8">
              <Button variant="outline">Charger plus</Button>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
