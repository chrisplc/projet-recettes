import { useState } from "react"
import { Book, Gauge, Leaf, ListTodo, Logout, Menu, XIcon } from "@/components/icons"
import { Link } from "@/components/link"
import Logo from "@/components/logo"
import { useAuth } from "@/lib/auth"
import { navigate } from "@/lib/router"
import { cn } from "@/lib/utils"

const NAV = [
  { to: "/recettes", label: "Recettes", icon: Book, pages: ["recipes", "recipe"] },
  { to: "/listes", label: "Listes de courses", icon: ListTodo, pages: ["lists", "list"] },
  { to: "/ingredients", label: "Ingrédients", icon: Leaf, pages: ["ingredients"] },
  { to: "/admin", label: "Administration", icon: Gauge, pages: ["admin"], adminOnly: true },
]

export default function AppShell({ route, children }) {
  const { user, isAdmin, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const items = NAV.filter((item) => !item.adminOnly || isAdmin)

  // deconnexion puis retour a l'accueil
  function handleLogout() {
    logout()
    navigate("/connexion")
  }

  const nav = (
    <nav aria-label="Navigation principale" className="flex flex-col gap-0.5">
      {items.map(({ to, label, icon: Icon, pages }) => {
        const active = pages.includes(route.name)
        return (
          <Link
            key={to}
            to={to}
            onClick={() => setMenuOpen(false)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
              active && "bg-card text-foreground shadow-card hover:bg-card",
            )}
          >
            <Icon size={16} className={active ? "text-brand" : undefined} />
            {label}
          </Link>
        )
      })}
    </nav>
  )

  const account = (
    <div className="flex items-center gap-3 rounded-xl border bg-card p-2.5 shadow-card">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-medium text-brand-ink uppercase">
        {user.email[0]}
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium" title={user.email}>{user.email}</span>
        <span className="text-xs text-muted-foreground">{isAdmin ? "Administrateur" : "Membre"}</span>
      </div>
      <button
        type="button"
        onClick={handleLogout}
        aria-label="Se déconnecter"
        className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        <Logout size={16} />
      </button>
    </div>
  )

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[15rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-6 border-r bg-sidebar p-3 md:flex">
        <Link to="/" aria-label="Mijote, accueil" className="flex h-9 items-center rounded-lg px-2.5">
          <Logo size={24} />
        </Link>
        <div className="flex-1">{nav}</div>
        {account}
      </aside>

      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/90 px-4 backdrop-blur md:hidden">
        <Link to="/" aria-label="Mijote, accueil">
          <Logo size={22} />
        </Link>
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          className="flex size-10 items-center justify-center rounded-full hover:bg-muted"
        >
          {menuOpen ? <XIcon size={18} /> : <Menu size={18} />}
        </button>
      </div>
      {menuOpen && (
        <div id="mobile-menu" className="sticky top-14 z-20 flex flex-col gap-4 border-b bg-sidebar p-3 md:hidden">
          {nav}
          {account}
        </div>
      )}

      <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-6xl flex-col gap-8">{children}</div>
      </main>
    </div>
  )
}
