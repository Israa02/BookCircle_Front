"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { RecommendationCard } from "@/components/recommendation-card"
import { CustomAvatar } from "@/components/ui/custom-avatar"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import { getUserById } from "@/lib/service/userService"
import { getRecommendations } from "@/lib/service/recommendationService"
import type { Recommendation, UserProfile } from "@/lib/types"
import { ArrowLeft, MapPin, LinkIcon, Calendar, UserPlus, UserMinus, BookOpen } from "lucide-react"

export default function UserProfilePage() {
  const params = useParams()
  const userId = Array.isArray(params.id) ? params.id[0] : params.id  // sécuriser id
  const { isAuthenticated } = useAuth()

  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [userRecommendations, setUserRecommendations] = useState<Recommendation[]>([])
  const [isFollowing, setIsFollowing] = useState(false)
  const [followersCount, setFollowersCount] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchUserData = async () => {
      if (!userId) return
      try {
        setIsLoading(true)
        // 🔹 Récupérer le profil utilisateur
        const resProfile = await getUserById(userId)
        const userProfile: UserProfile = resProfile.data.data
        setProfile(userProfile)
        setIsFollowing(userProfile.isFollowing || false)
        setFollowersCount(userProfile.followersCount || 0)

        // 🔹 Récupérer toutes les recommandations et filtrer par utilisateur
        const resRecs = await getRecommendations()
        const allRecs: Recommendation[] = resRecs.data.data.recommendations || []
        const filteredRecs = allRecs.filter((r) => r.user.id === userId)
        setUserRecommendations(filteredRecs)
      } catch (error) {
        console.error("Erreur lors de la récupération du profil ou des recommandations :", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchUserData()
  }, [userId])

  const handleFollow = () => {
    if (!isAuthenticated || !profile) return
    setIsFollowing(!isFollowing)
    setFollowersCount(isFollowing ? followersCount - 1 : followersCount + 1)
    // 🔹 Ici tu peux appeler une API pour mettre à jour le follow/unfollow
  }

  if (isLoading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Chargement du profil...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 py-8">
        {/* Bouton retour */}
        <Button variant="ghost" asChild className="mb-6 -ml-2">
          <Link href="/feed">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour
          </Link>
        </Button>

        {/* Header du profil */}
        <div className="bg-card rounded-xl border border-border p-6 md:p-8 mb-8">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <CustomAvatar src={profile.avatar} alt={profile.name} size="xl" className="mx-auto md:mx-0" />

            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-center gap-3 mb-3">
                <h1 className="text-2xl md:text-3xl font-bold text-card-foreground">{profile.name}</h1>
                <Button
                  variant={isFollowing ? "outline" : "default"}
                  size="sm"
                  onClick={handleFollow}
                  className="mx-auto md:mx-0"
                >
                  {isFollowing ? (
                    <>
                      <UserMinus className="h-4 w-4 mr-2" />
                      Ne plus suivre
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4 mr-2" />
                      Suivre
                    </>
                  )}
                </Button>
              </div>

              {profile.bio && <p className="text-muted-foreground mb-4 max-w-xl">{profile.bio}</p>}

              <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm text-muted-foreground mb-4">
                {profile.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {profile.location}
                  </span>
                )}
                {profile.website && (
                  <a
                    href={`https://${profile.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 hover:text-primary transition-colors"
                  >
                    <LinkIcon className="h-4 w-4" />
                    {profile.website}
                  </a>
                )}
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Membre depuis{" "}
                  {profile.joinedAt
                    ? new Date(profile.joinedAt).toLocaleDateString("fr-FR", { month: "long", year: "numeric" })
                    : "-"}
                </span>
              </div>

              {/* Stats */}
              <div className="flex justify-center md:justify-start gap-6">
                <div className="text-center">
                  <p className="text-2xl font-bold text-card-foreground">{profile.recommendationsCount || 0}</p>
                  <p className="text-sm text-muted-foreground">Recommandations</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-card-foreground">{followersCount}</p>
                  <p className="text-sm text-muted-foreground">Abonnés</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-card-foreground">{profile.followingCount || 0}</p>
                  <p className="text-sm text-muted-foreground">Abonnements</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recommandations */}
        <section>
          <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            Recommandations de {profile.name}
          </h2>

          {userRecommendations.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-6">
              {userRecommendations.map((rec, index) => (
                <RecommendationCard key={rec.id || `rec-${index}`} recommendation={rec} />
              ))}
            </div>
          ) : (
            <div className="bg-card rounded-xl border border-border p-8 text-center">
              <p className="text-muted-foreground">Cet utilisateur n'a pas encore publié de recommandation.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
