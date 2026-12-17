import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { api } from './api'

export interface Owner {
  name: string
  email: string
  emailConfirmed: boolean
  businessName: string | null
  googleReviewUrl: string | null
  plan: string
  clientLimit: number
  clientsUsed: number
}

const Context = createContext<{ owner: Owner | null; refresh: () => Promise<void> }>({ owner: null, refresh: async () => {} })
export const useSession = () => useContext(Context)

export const initials = (name: string) => name.split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase()

export function SessionProvider({ children }: { children: ReactNode }) {
  const [owner, setOwner] = useState<Owner | null>(null)
  const [loading, setLoading] = useState(true)
  const refresh = useCallback(async () => {
    const data = await api<{ owner: Owner }>('/me').catch(() => null)
    setOwner(data?.owner ?? null)
    setLoading(false)
  }, [])
  useEffect(() => void refresh(), [refresh])
  if (loading) return null
  return <Context.Provider value={{ owner, refresh }}>{children}</Context.Provider>
}

/** Owner-only routes. With `onboarded`, onboarding must be finished first. */
export function RequireOwner({ onboarded = false }: { onboarded?: boolean }) {
  const { owner } = useSession()
  if (!owner) return <Navigate to="/owner/login" replace />
  if (onboarded && !owner.businessName) return <Navigate to="/owner/onboarding" replace />
  return <Outlet />
}
