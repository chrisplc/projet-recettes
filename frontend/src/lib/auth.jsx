import { createContext, useCallback, useContext, useEffect, useState } from "react"
import { api } from "@/lib/api"

const AuthContext = createContext(null)

function readToken() {
  try {
    return localStorage.getItem("token")
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readToken)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(token))

  const logout = useCallback(() => {
    try {
      localStorage.removeItem("token")
    } catch {
      // stockage bloqué : la déconnexion en mémoire juste en dessous suffit
    }
    setToken(null)
    setUser(null)
  }, [])

  // Tous les appels passent par ici : ajoute le token et déconnecte quand l'API répond 401
  const request = useCallback(
    async (path, options = {}) => {
      const result = await api(path, { ...options, token })
      if (result.status === 401 && token) logout()
      return result
    },
    [token, logout],
  )

  useEffect(() => {
    if (!token) return
    let cancelled = false
    api("/users/me", { token })
      .then(({ status, data }) => {
        if (cancelled) return
        if (status === 200) setUser(data)
        else logout()
      })
      .catch(() => !cancelled && logout())
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [token, logout])

  async function login(email, password) {
    const { status, data } = await api("/security/login", { method: "POST", body: { email, password } })
    if (status !== 200) return status
    try {
      localStorage.setItem("token", data.token)
    } catch {
      // stockage bloqué : la session dure jusqu'à la fermeture de l'onglet
    }
    setLoading(true)
    setToken(data.token)
    return status
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, request, isAdmin: user?.role === "ADMIN" }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components -- le hook va avec son provider
export function useAuth() {
  return useContext(AuthContext)
}
