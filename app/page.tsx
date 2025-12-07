"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Navbar } from "@/components/navbar"
import { BookCard } from "@/components/book-card"
import { RecommendationCard } from "@/components/recommendation-card"
import { Button } from "@/components/ui/button"
import { ArrowRight, BookOpen, Users, Star, TrendingUp } from "lucide-react"

import { getBooks } from "@/lib/service/bookService"
import { getRecommendations } from "@/lib/service/recommendationService"
import type { Book, Recommendation } from "@/lib/types"

export default function HomePage() {
  const [featuredBooks, setFeaturedBooks] = useState<Book[]>([])
  const [recentRecommendations, setRecentRecommendations] = useState<Recommendation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const booksRes = await getBooks(1, 4) // pagination (page 1, limit 4)
        const recsRes = await getRecommendations(1, 3)

        setFeaturedBooks(booksRes.data.data.books || [])
        setRecentRecommendations(recsRes.data.data.recommendations || [])
      } catch (err) {
        console.error("Error fetching homepage data:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/5" />
          <div className="container mx-auto px-4 py-16 md:py-24 relative">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight text-balance">
                Découvrez votre prochaine <span className="text-primary">lecture préférée</span>
              </h1>
              <p className="mt-6 text-lg md:text-xl text-muted-foreground">
                Rejoignez une communauté passionnée de lecteurs. Partagez vos recommandations, découvrez de nouveaux
                livres et connectez-vous avec d'autres amoureux de la littérature.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
                <Button size="lg" asChild>
                  <Link href="/explore">
                    Explorer les livres
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/recommend">Partager une recommandation</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="border-y border-border bg-card/50">
          <div className="container mx-auto px-4 py-12">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {[
                { icon: BookOpen, value: "10K+", label: "Livres référencés" },
                { icon: Users, value: "25K+", label: "Lecteurs actifs" },
                { icon: Star, value: "50K+", label: "Recommandations" },
                { icon: TrendingUp, value: "98%", label: "Satisfaction" },
              ].map((stat, i) => (
                <div key={i} className="text-center">
                  <stat.icon className="h-8 w-8 text-primary mx-auto mb-3" />
                  <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Books */}
        <section className="container mx-auto px-4 py-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-foreground">Livres populaires</h2>
              <p className="text-muted-foreground mt-1">Les livres les plus recommandés</p>
            </div>
            <Button variant="ghost" asChild className="hidden sm:flex">
              <Link href="/explore">
                Voir tout
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {loading ? (
              <p>Chargement...</p>
            ) : (
              featuredBooks.map((book) => <BookCard key={book.id} book={book} />)
            )}
          </div>

          <Button variant="ghost" asChild className="w-full mt-6 sm:hidden">
            <Link href="/explore">
              Voir tous les livres
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </section>

        {/* Recent Recommendations */}
        <section className="bg-card/30 border-y border-border">
          <div className="container mx-auto px-4 py-16">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-foreground">Recommandations récentes</h2>
                <p className="text-muted-foreground mt-1">Ce que la communauté lit</p>
              </div>
              <Button variant="ghost" asChild className="hidden sm:flex">
                <Link href="/feed">
                  Voir le fil
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {loading ? (
                <p>Chargement...</p>
              ) : (
                recentRecommendations.map((rec, index) => (
                  <RecommendationCard key={rec.id || `rec-${index}`} recommendation={rec} />
                ))
              )}
            </div>

            <Button variant="ghost" asChild className="w-full mt-6 sm:hidden">
              <Link href="/feed">
                Voir le fil d'actualité
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>
    </div>
  )
}
