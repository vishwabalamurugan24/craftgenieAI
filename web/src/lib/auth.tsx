import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from './supabase'

export type Profile = {
  id: string
  name?: string
  phone?: string
  village?: string
  craft_type?: string
}

type AuthValue = {
  session: Session | null
  user: User | null
  profile: Profile | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, name: string, phone?: string) => Promise<{ needsConfirm: boolean }>
  sendOtp: (phone: string) => Promise<void>
  verifyOtp: (phone: string, token: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
    })
    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    const user = session?.user
    if (!user) {
      setProfile(null)
      return
    }
    let active = true
    supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!active) return
        const meta = user.user_metadata || {}
        setProfile(
          (data as Profile | null) || {
            id: user.id,
            name: meta.name || user.email?.split('@')[0] || 'Artisan',
            phone: meta.phone || '',
          },
        )
      })
    return () => {
      active = false
    }
  }, [session?.user])

  const value = useMemo<AuthValue>(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      loading,
      async signIn(email, password) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) {
          if (/invalid login credentials/i.test(error.message)) throw new Error('Wrong email or password.')
          throw new Error(error.message || 'Could not log in.')
        }
        setSession(data.session)
      },
      async signUp(email, password, name, phone) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { name, phone: phone || '' } },
        })
        if (error) {
          if (/already registered|already exists/i.test(error.message)) {
            throw new Error('This email already has an account. Choose Login.')
          }
          throw new Error(error.message)
        }
        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          throw new Error('This email already has an account. Choose Login.')
        }
        if (!data.session) return { needsConfirm: true }
        setSession(data.session)
        return { needsConfirm: false }
      },
      async sendOtp(phone) {
        const { error } = await supabase.auth.signInWithOtp({ phone })
        if (error) {
          if (/phone.*(disabled|not enabled)|sms/i.test(error.message)) {
            throw new Error('Phone login is not switched on in Supabase yet. Use email login below.')
          }
          if (/rate limit|too many/i.test(error.message)) {
            throw new Error('Too many tries. Wait a minute and try again.')
          }
          throw new Error(error.message || 'Could not send the OTP.')
        }
      },
      async verifyOtp(phone, token) {
        const { data, error } = await supabase.auth.verifyOtp({ phone, token, type: 'sms' })
        if (error) {
          if (/expired/i.test(error.message)) throw new Error('This OTP has expired. Send a new one.')
          if (/invalid|incorrect/i.test(error.message)) throw new Error('Wrong OTP. Check the digits and try again.')
          throw new Error(error.message || 'Could not verify the OTP.')
        }
        setSession(data.session)
      },
      async signOut() {
        await supabase.auth.signOut()
        setSession(null)
      },
    }),
    [session, profile, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
