"use client"

import { useState, useEffect } from "react"
import { Navbar } from "@/components/navbar"
import { ProtectedRoute } from "@/components/protected-route"
import { RecommendationCard } from "@/components/recommendation-card"
import { CustomAvatar } from "@/components/ui/custom-avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Modal } from "@/components/ui/modal"
import { useAuth } from "@/lib/auth-context"
import { cn } from "@/lib/utils"
import { MapPin, Calendar, BookOpen, Heart, Edit2, Loader2 } from "lucide-react"
import { getRecommendations } from "@/lib/service/recommendationService"
import type { Recommendation, Book } from "@/lib/types"

type Tab = "recommendations" | "likes" | "bookmarks"

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const [activeTab, setActiveTab] = useState<Tab>("recommendations")
  const [showEditModal, setShowEditModal] = useState(false)
  const [editForm, setEditForm] = useState({
    name: user?.name || "",
    bio: user?.bio || "",
    location: "",
    website: "",
  })
  const [isSaving, setIsSaving] = useState(false)
  const [userRecommendations, setUserRecommendations] = useState<Recommendation[]>([])
  const [likedRecommendations, setLikedRecommendations] = useState<Recommendation[]>([])
  const [bookmarkedRecommendations, setBookmarkedRecommendations] = useState<Recommendation[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Default Book object for fallback
  const defaultBook: Book = {
    id: "",
    title: "Chargement...",
    author: "Chargement...",
    cover: "",
    summary: "",
    genres: [],
    year: 0,
    rating: 0,
    ratingsCount: 0
  }

  // 🔹 Fetch user's recommendations
  const fetchUserRecommendations = async () => {
    try {
      setIsLoading(true)
      const response = await getRecommendations()
      const allRecs: Recommendation[] = response.data.data.recommendations || []

      // Filter by current user and ensure book exists
      const userRecs = allRecs
        .filter((r) => r.user.id === user?.id)
        .map((r) => ({ ...r, book: r.book || defaultBook }))

      const likedRecs = allRecs
        .filter((r) => r.isLiked)
        .map((r) => ({ ...r, book: r.book || defaultBook }))

      const bookmarkedRecs = allRecs
        .filter((r) => r.isBookmarked)
        .map((r) => ({ ...r, book: r.book || defaultBook }))

      setUserRecommendations(userRecs)
      setLikedRecommendations(likedRecs)
      setBookmarkedRecommendations(bookmarkedRecs)
    } catch (error) {
      console.error("Erreur lors de la récupération des recommandations :", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (user?.id) fetchUserRecommendations()
  }, [user?.id])

  const handleSaveProfile = async () => {
    setIsSaving(true)
    await new Promise((resolve) => setTimeout(resolve, 1000)) // simulate API call
    updateUser({
      name: editForm.name,
      bio: editForm.bio,
    })
    setIsSaving(false)
    setShowEditModal(false)
  }

  const tabs = [
    { id: "recommendations" as Tab, label: "Recommandations", icon: BookOpen, count: userRecommendations.length },
    { id: "likes" as Tab, label: "J'aime", icon: Heart, count: likedRecommendations.length },
    { id: "bookmarks" as Tab, label: "Enregistrés", icon: BookOpen, count: bookmarkedRecommendations.length },
  ]

  const getActiveContent = () => {
    switch (activeTab) {
      case "recommendations":
        return userRecommendations
      case "likes":
        return likedRecommendations
      case "bookmarks":
        return bookmarkedRecommendations
      default:
        return []
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <ProtectedRoute>
        <main className="container mx-auto px-4 py-8">
          {/* Profile Header */}
          <div className="bg-card rounded-xl border border-border p-6 md:p-8 mb-8">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <CustomAvatar
                src={user?.avatar}
                alt={user?.name || "Utilisateur"}
                size="xl"
                className="mx-auto md:mx-0"
              />
              <div className="flex-1 text-center md:text-left">
                <div className="flex flex-col md:flex-row md:items-center gap-3 mb-3">
                  <h1 className="text-2xl md:text-3xl font-bold text-card-foreground">{user?.name}</h1>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowEditModal(true)}
                    className="mx-auto md:mx-0"
                  >
                    <Edit2 className="h-4 w-4 mr-2" />
                    Modifier le profil
                  </Button>
                </div>

                {user?.bio && <p className="text-muted-foreground mb-4 max-w-xl">{user.bio}</p>}

                <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm text-muted-foreground mb-4">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {editForm.location || "Non renseigné"}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Membre depuis 2024
                  </span>
                </div>

                {/* Stats */}
                <div className="flex justify-center md:justify-start gap-6">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-card-foreground">{userRecommendations.length}</p>
                    <p className="text-sm text-muted-foreground">Recommandations</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-card-foreground">{user?.followersCount || 0}</p>
                    <p className="text-sm text-muted-foreground">Abonnés</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-card-foreground">{user?.followingCount || 0}</p>
                    <p className="text-sm text-muted-foreground">Abonnements</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-border mb-6">
            <div className="flex gap-1 overflow-x-auto pb-px">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap focus-ring",
                      activeTab === tab.id
                        ? "border-primary text-primary"
                        : "border-transparent text-muted-foreground hover:text-foreground hover:border-border",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                    <span className="bg-secondary px-2 py-0.5 rounded-full text-xs">{tab.count}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Content */}
          <div className="grid md:grid-cols-2 gap-6">
            {isLoading
              ? [...Array(3)].map((_, i) => (
                  <RecommendationCard
                    key={i}
                    recommendation={{
                      id: `loading-${i}`,
                      user: user!,
                      book: defaultBook,
                      rating: 0,
                      comment: "",
                      tags: [],
                      likesCount: 0,
                      commentsCount: 0,
                      isLiked: false,
                      isBookmarked: false,
                      createdAt: new Date().toISOString(),
                    }}
                  />
                ))
              : getActiveContent().length > 0
              ? getActiveContent().map((rec, index) => (
                  <RecommendationCard
                    key={rec.id || `rec-${index}`}
                    recommendation={{
                      ...rec,
                      book: rec.book || defaultBook,
                    }}
                  />
                ))
              : (
                <div className="col-span-2 text-center py-12">
                  <p className="text-muted-foreground">
                    {activeTab === "recommendations" && "Vous n'avez pas encore publié de recommandation."}
                    {activeTab === "likes" && "Vous n'avez pas encore aimé de recommandation."}
                    {activeTab === "bookmarks" && "Vous n'avez pas encore enregistré de recommandation."}
                  </p>
                </div>
              )}
          </div>
        </main>
      </ProtectedRoute>

      {/* Edit Profile Modal */}
      <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="Modifier le profil" size="lg">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleSaveProfile()
          }}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor="edit-name">Nom</Label>
            <Input
              id="edit-name"
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              placeholder="Votre nom"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-bio">Bio</Label>
            <Textarea
              id="edit-bio"
              value={editForm.bio}
              onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
              placeholder="Parlez-nous de vous..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-location">Localisation</Label>
            <Input
              id="edit-location"
              value={editForm.location}
              onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
              placeholder="Ville, Pays"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-website">Site web</Label>
            <Input
              id="edit-website"
              value={editForm.website}
              onChange={(e) => setEditForm({ ...editForm, website: e.target.value })}
              placeholder="https://votresite.com"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1" disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Enregistrer
            </Button>
            <Button type="button" variant="outline" onClick={() => setShowEditModal(false)}>
              Annuler
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
