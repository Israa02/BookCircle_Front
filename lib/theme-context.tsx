"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

type Theme = "dark" | "light"

interface ThemeContextType {
  theme: Theme
  toggleTheme: () => void
  setTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Force toujours le mode dark pour fond noir permanent
  const [theme, setThemeState] = useState<Theme>("dark")

  useEffect(() => {
    // Force toujours le mode dark
    document.documentElement.classList.remove("light", "dark")
    document.documentElement.classList.add("dark")
    localStorage.setItem("bookcircle_theme", "dark")
  }, [])

  const setTheme = (newTheme: Theme) => {
    // Ignore les changements de thème, force toujours dark
    setThemeState("dark")
    localStorage.setItem("bookcircle_theme", "dark")
    document.documentElement.classList.remove("light", "dark")
    document.documentElement.classList.add("dark")
  }

  const toggleTheme = () => {
    // Désactivé - toujours dark
    // Ne fait rien pour maintenir le fond noir
  }

  return <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }
  return context
}
