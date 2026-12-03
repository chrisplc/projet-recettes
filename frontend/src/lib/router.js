import { useEffect, useState } from "react"

// Routeur minimal sur l'API History du navigateur : une URL par page, aucune dépendance.
// Chaque route : [motif, nom de la page]. ":id" capture un segment du chemin.
const ROUTES = [
  ["/", "home"],
  ["/connexion", "login"],
  ["/inscription", "register"],
  ["/recettes", "recipes"],
  ["/recettes/:id", "recipe"],
  ["/ingredients", "ingredients"],
  ["/listes", "lists"],
  ["/listes/:id", "list"],
  ["/admin", "admin"],
]

function match(pathname) {
  const parts = pathname.replace(/\/+$/, "").split("/").filter(Boolean)
  for (const [pattern, name] of ROUTES) {
    const segments = pattern.split("/").filter(Boolean)
    if (segments.length !== parts.length) continue
    const params = {}
    const ok = segments.every((segment, i) => {
      if (segment.startsWith(":")) {
        params[segment.slice(1)] = decodeURIComponent(parts[i])
        return true
      }
      return segment === parts[i]
    })
    if (ok) return { name, ...params }
  }
  return { name: "not-found" }
}

export function navigate(path, { replace = false } = {}) {
  if (path === window.location.pathname) return
  window.history[replace ? "replaceState" : "pushState"](null, "", path)
  window.dispatchEvent(new PopStateEvent("popstate"))
}

export function useRoute() {
  const [route, setRoute] = useState(() => match(window.location.pathname))

  useEffect(() => {
    const onChange = () => {
      setRoute(match(window.location.pathname))
      window.scrollTo(0, 0)
    }
    window.addEventListener("popstate", onChange)
    return () => window.removeEventListener("popstate", onChange)
  }, [])

  return route
}
