"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { Modal } from "@/components/ui/modal"
import { AuthForm } from "@/components/auth-form"

interface ProtectedRouteProps {
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function ProtectedRoute({ children, fallback }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useAuth()
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [authMode, setAuthMode] = useState<"login" | "register">("login")

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      setShowAuthModal(true)
    }
  }, [isLoading, isAuthenticated])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <>
        {fallback || (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
            <h2 className="text-2xl font-bold text-foreground mb-2">Connexion requise</h2>
            <p className="text-muted-foreground mb-6">Vous devez être connecté pour accéder à cette page.</p>
          </div>
        )}
        <Modal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          title={authMode === "login" ? "Connexion" : "Créer un compte"}
          description="Connectez-vous pour accéder à cette fonctionnalité"
        >
          <AuthForm
            mode={authMode}
            onSuccess={() => setShowAuthModal(false)}
            onSwitchMode={() => setAuthMode(authMode === "login" ? "register" : "login")}
          />
        </Modal>
      </>
    )
  }

  return <>{children}</>
}
