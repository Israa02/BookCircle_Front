"use client"

import { createContext, useContext, useState, useEffect, type ReactNode, useCallback } from "react"
import { login as loginAPI, signup as signupAPI } from "@/lib/service/authService"

interface User {
  id: string
  email: string
  name: string
  avatar?: string
  bio?: string
  followersCount: number
  followingCount: number
  recommendationsCount: number
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, name: string) => Promise<void>
  logout: () => void
  updateUser: (data: Partial<User>) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for existing session
    const token = localStorage.getItem("bookcircle_token")
    const savedUser = localStorage.getItem("bookcircle_user")

    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser))
      } catch {
        localStorage.removeItem("bookcircle_token")
        localStorage.removeItem("bookcircle_user")
      }
    }
    setIsLoading(false)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true)
    try {
      const response = await loginAPI(email, password)
      const { accessToken, user: userData } = response.data.data

      localStorage.setItem("bookcircle_token", accessToken)
      localStorage.setItem("token", accessToken)
      localStorage.setItem("bookcircle_user", JSON.stringify(userData))
      setUser(userData)
    } catch (error) {
      console.error("Login failed:", error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }, [])

  const register = useCallback(async (email: string, password: string, name: string) => {
    setIsLoading(true)
    try {
      const response = await signupAPI(name, email, password)
      const { accessToken, user: userData } = response.data.data

      localStorage.setItem("bookcircle_token", accessToken)
      localStorage.setItem("token", accessToken)
      localStorage.setItem("bookcircle_user", JSON.stringify(userData))
      setUser(userData)
    } catch (error) {
      console.error("Signup failed:", error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem("bookcircle_token")
    localStorage.removeItem("token")
    localStorage.removeItem("bookcircle_user")
    setUser(null)
  }, [])

  const updateUser = useCallback((data: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return null
      const updated = { ...prev, ...data }
      localStorage.setItem("bookcircle_user", JSON.stringify(updated))
      return updated
    })
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
