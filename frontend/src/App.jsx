import { lazy, Suspense, useEffect, useState } from "react"
import AppShell from "@/components/app-shell"
import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import Empty from "@/components/empty"
import { EMPTY_IMAGES } from "@/lib/empty-images"
import { AuthProvider, useAuth } from "@/lib/auth"
import { navigate, useRoute } from "@/lib/router"
import AdminUsers from "@/views/admin-users"
import Ingredients from "@/views/ingredients"
import Login from "@/views/login"
import RecipeDetail from "@/views/recipe-detail"
import Recipes from "@/views/recipes"
import Register from "@/views/register"
import ShoppingListDetail from "@/views/shopping-list-detail"
import ShoppingLists from "@/views/shopping-lists"

const Landing = lazy(() => import("@/views/landing"))

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  )
}

// la navbar + la page qui correspond a l'url
function Shell() {
  const { user, loading, isAdmin } = useAuth()
  const route = useRoute()
  const [notice, setNotice] = useState("")

  useEffect(() => {
    if (user && ["login", "register"].includes(route.name)) navigate("/recettes", { replace: true })
  }, [user, route.name])

  if (loading) return <p className="p-6 text-muted-foreground">Chargement…</p>

  if (route.name === "home") {
    return (
      <Suspense fallback={null}>
        <Landing />
      </Suspense>
    )
  }

  if (!user) {
    if (route.name === "register") {
      return (
        <Register
          onRegistered={(created) => {
            setNotice(`Compte créé pour ${created.email}. Connecte-toi.`)
            navigate("/connexion")
          }}
        />
      )
    }
    return <Login notice={notice} />
  }

  return (
    <AppShell route={route}>
      <Page route={route} isAdmin={isAdmin} />
    </AppShell>
  )
}

// choisit la page selon la route
function Page({ route, isAdmin }) {
  switch (route.name) {
    case "recipes":
      return <Recipes onOpen={(id) => navigate(`/recettes/${id}`)} />
    case "recipe":
      return <RecipeDetail key={route.id} id={route.id} />
    case "ingredients":
      return <Ingredients />
    case "lists":
      return <ShoppingLists onOpen={(id) => navigate(`/listes/${id}`)} />
    case "list":
      return <ShoppingListDetail key={route.id} id={route.id} />
    case "admin":
      if (isAdmin) return <AdminUsers />
      return <NotFound title="Accès réservé" text="Cette page est réservée aux administrateurs." />
    case "login":
    case "register":
      return null
    default:
      return <NotFound title="Page introuvable" text="Cette adresse ne correspond à aucune page." />
  }
}

// page 404
function NotFound({ title, text }) {
  return (
    <Empty images={EMPTY_IMAGES.missing}
        title={title}
        text={text}
        action={
          <Button asChild variant="outline">
            <Link to="/recettes">Retour aux recettes</Link>
          </Button>
        }
      />
  )
}
