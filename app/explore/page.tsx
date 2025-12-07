"use client"

import { useState, useMemo, useEffect } from "react"
import { Navbar } from "@/components/navbar"
import { BookCard } from "@/components/book-card"
import { SearchInput } from "@/components/ui/search-input"
import { Button } from "@/components/ui/button"
import { Tag } from "@/components/ui/tag"
import { BookCardSkeleton } from "@/components/ui/skeleton-loader"
import { genres } from "@/lib/mock-data" // pour garder les genres
import { cn } from "@/lib/utils"
import { SlidersHorizontal, Grid3X3, List, ChevronDown } from "lucide-react"
import { getBooks } from "@/lib/service/bookService"
import type { Book } from "@/lib/types"

export default function ExplorePage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedGenre, setSelectedGenre] = useState("Tous")
  const [selectedYear, setSelectedYear] = useState<string>("all")
  const [sortBy, setSortBy] = useState<"rating" | "year" | "title">("rating")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [showFilters, setShowFilters] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [allBooks, setAllBooks] = useState<Book[]>([])

  const years = ["all", "2020s", "2010s", "2000s", "1990s", "1900s", "Classiques"]

  // 🔹 Fetch books from backend
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setIsLoading(true)
        const response = await getBooks()
        const books = response.data.data.books || []
        setAllBooks(books)
      } catch (error) {
        console.error("Error fetching books:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchBooks()
  }, [])

  const filteredBooks = useMemo(() => {
    let result = [...allBooks]

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (book) =>
          book.title.toLowerCase().includes(query) ||
          book.author.toLowerCase().includes(query),
      )
    }

    // Genre filter
    if (selectedGenre !== "Tous") {
      result = result.filter((book) => book.genres?.includes(selectedGenre))
    }

    // Year filter
    if (selectedYear !== "all") {
      result = result.filter((book) => {
        const year = book.year
        switch (selectedYear) {
          case "2020s":
            return year >= 2020
          case "2010s":
            return year >= 2010 && year < 2020
          case "2000s":
            return year >= 2000 && year < 2010
          case "1990s":
            return year >= 1990 && year < 2000
          case "1900s":
            return year >= 1900 && year < 1990
          case "Classiques":
            return year < 1900
          default:
            return true
        }
      })
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case "rating":
          return b.rating - a.rating
        case "year":
          return b.year - a.year
        case "title":
          return a.title.localeCompare(b.title)
        default:
          return 0
      }
    })

    return result
  }, [searchQuery, selectedGenre, selectedYear, sortBy, allBooks])

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">Explorer les livres</h1>
          <p className="text-muted-foreground mt-2">
            Découvrez notre collection de {allBooks.length} livres recommandés
          </p>
        </div>

        {/* Search & Filters */}
        <div className="space-y-4 mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Rechercher par titre ou auteur..."
              className="flex-1"
            />
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="gap-2">
                <SlidersHorizontal className="h-4 w-4" />
                Filtres
                <ChevronDown className={cn("h-4 w-4 transition-transform", showFilters && "rotate-180")} />
              </Button>
              <div className="hidden sm:flex border border-border rounded-lg p-1">
                <Button
                  variant={viewMode === "grid" ? "secondary" : "ghost"}
                  size="icon"
                  onClick={() => setViewMode("grid")}
                  aria-label="Vue grille"
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "secondary" : "ghost"}
                  size="icon"
                  onClick={() => setViewMode("list")}
                  aria-label="Vue liste"
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Expandable filters */}
          {showFilters && (
            <div className="bg-card border border-border rounded-xl p-4 space-y-4 animate-in slide-in-from-top duration-200">
              {/* Genres */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Genre</label>
                <div className="flex flex-wrap gap-2">
                  {genres.map((genre) => (
                    <button
                      key={genre}
                      onClick={() => setSelectedGenre(genre)}
                      className={cn(
                        "px-3 py-1.5 rounded-full text-sm font-medium transition-colors focus-ring",
                        selectedGenre === genre
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-secondary-foreground hover:bg-secondary/80",
                      )}
                    >
                      {genre}
                    </button>
                  ))}
                </div>
              </div>

              {/* Years */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Période</label>
                <div className="flex flex-wrap gap-2">
                  {years.map((year) => (
                    <button
                      key={year}
                      onClick={() => setSelectedYear(year)}
                      className={cn(
                        "px-3 py-1.5 rounded-full text-sm font-medium transition-colors focus-ring",
                        selectedYear === year
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-secondary-foreground hover:bg-secondary/80",
                      )}
                    >
                      {year === "all" ? "Toutes" : year}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Trier par</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { value: "rating", label: "Note" },
                    { value: "year", label: "Année" },
                    { value: "title", label: "Titre" },
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setSortBy(option.value as any)}
                      className={cn(
                        "px-3 py-1.5 rounded-full text-sm font-medium transition-colors focus-ring",
                        sortBy === option.value
                          ? "bg-accent text-accent-foreground"
                          : "bg-secondary text-secondary-foreground hover:bg-secondary/80",
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        {isLoading ? (
          <div
            className={cn(
              "grid gap-4 md:gap-6",
              viewMode === "grid" ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-4" : "grid-cols-1 md:grid-cols-2",
            )}
          >
            {[...Array(8)].map((_, i) => (
              <BookCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredBooks.length > 0 ? (
          <div
            className={cn(
              "grid gap-4 md:gap-6",
              viewMode === "grid" ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-4" : "grid-cols-1 md:grid-cols-2",
            )}
          >
            {filteredBooks.map((book) => (
              <BookCard key={book.id} book={book} size={viewMode === "list" ? "lg" : "md"} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-lg text-muted-foreground">Aucun livre ne correspond à votre recherche.</p>
            <Button
              variant="link"
              onClick={() => {
                setSearchQuery("")
                setSelectedGenre("Tous")
                setSelectedYear("all")
              }}
              className="mt-2"
            >
              Réinitialiser les filtres
            </Button>
          </div>
        )}
      </main>
    </div>
  )
}
