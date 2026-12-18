import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  // Id of the user whose profile fetch has finished. Until it matches user.id,
  // ban status is still unknown and posting controls stay hidden.
  const [profileUserId, setProfileUserId] = useState(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [authModalOpen, setAuthModalOpen] = useState(false)

  // Load the current session on mount and subscribe to auth changes.
  useEffect(() => {
    if (!isSupabaseConfigured) return
    let active = true

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setUser(data.session?.user ?? null)
      setLoading(false)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [])

  // Fetch the profile whenever the user changes, including the moderation flag.
  useEffect(() => {
    if (!isSupabaseConfigured || !user) {
      setProfile(null)
      setProfileUserId(null)
      return
    }
    let active = true
    const userId = user.id
    ;(async () => {
      const full = await supabase
        .from('profiles')
        .select('id, username, is_banned')
        .eq('id', userId)
        .maybeSingle()
      if (!active) return
      if (!full.error) {
        setProfile(full.data ?? null)
        setProfileUserId(userId)
        return
      }
      // Older databases without the moderation columns still need a username.
      const basic = await supabase
        .from('profiles')
        .select('id, username')
        .eq('id', userId)
        .maybeSingle()
      if (!active) return
      setProfile(basic.data ?? null)
      setProfileUserId(userId)
    })()
    return () => {
      active = false
    }
  }, [user])

  const signUp = useCallback(async (email, password, username) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { username }, emailRedirectTo: `${window.location.origin}/?confirmed=1` },
    })
    return { error }
  }, [])

  const signIn = useCallback(async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error }
  }, [])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
    setProfile(null)
    setProfileUserId(null)
  }, [])

  const profileLoaded = !isSupabaseConfigured || !user || profileUserId === user.id

  const value = {
    user,
    profile,
    // True once we know whether this account is banned (or there is no user).
    profileLoaded,
    isBanned: profile?.is_banned === true,
    loading,
    isConfigured: isSupabaseConfigured,
    signUp,
    signIn,
    signOut,
    authModalOpen,
    openAuthModal: useCallback(() => setAuthModalOpen(true), []),
    closeAuthModal: useCallback(() => setAuthModalOpen(false), []),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
