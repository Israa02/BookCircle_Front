import Link from "next/link"
import { Book, Github, Twitter } from "lucide-react"

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/50 backdrop-blur-sm">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <Book className="h-5 w-5 text-primary" />
            <span className="font-semibold text-foreground">BookCircle</span>
          </div>

          {/* Liens */}
          <nav className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="/explore" className="hover:text-primary transition-colors">
              Explorer
            </Link>
            <Link href="#" className="hover:text-primary transition-colors">
              À propos
            </Link>
            <Link href="#" className="hover:text-primary transition-colors">
              Confidentialité
            </Link>
            <Link href="#" className="hover:text-primary transition-colors">
              Contact
            </Link>
          </nav>

          {/* Réseaux sociaux */}
          <div className="flex items-center gap-3">
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors" aria-label="Twitter">
              <Twitter className="h-5 w-5" />
            </a>
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors" aria-label="GitHub">
              <Github className="h-5 w-5" />
            </a>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-border/50 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} BookCircle. Tous droits réservés.
        </div>
      </div>
    </footer>
  )
}
