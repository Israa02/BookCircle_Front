"use client"

import type React from "react"

import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"

interface AuthFormProps {
  mode: "login" | "register"
  onSuccess: () => void
  onSwitchMode: () => void
}

export function AuthForm({ mode, onSuccess, onSwitchMode }: AuthFormProps) {
  const { login, register, isLoading } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    try {
      if (mode === "login") {
        await login(email, password)
      } else {
        await register(email, password, name)
      }
      onSuccess()
    } catch (err) {
      setError("Une erreur est survenue. Veuillez réessayer.")
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {mode === "register" && (
        <div className="space-y-2">
          <Label htmlFor="name">Nom</Label>
          <Input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Votre nom"
            required
            disabled={isLoading}
          />
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="vous@exemple.com"
          required
          disabled={isLoading}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Mot de passe</Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
          minLength={6}
          disabled={isLoading}
        />
      </div>

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {mode === "login" ? "Se connecter" : "Créer un compte"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        {mode === "login" ? "Pas encore de compte ?" : "Déjà un compte ?"}
        <button type="button" onClick={onSwitchMode} className="ml-1 text-primary hover:underline focus-ring rounded">
          {mode === "login" ? "S'inscrire" : "Se connecter"}
        </button>
      </p>
    </form>
  )
}
