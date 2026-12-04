import { useEffect, useState } from "react"
import ConfirmDialog from "@/components/confirm-dialog"
import BulkDelete from "@/components/bulk-delete"
import DataTable from "@/components/data-table"
import { Book, Leaf, ListTodo, Trash, Users } from "@/components/icons"
import PageHeader from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { NumberTicker } from "@/components/ui/number-ticker"
import { useAuth } from "@/lib/auth"
import { cn } from "@/lib/utils"

const formatDate = (value) => new Date(value).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })

const STATS = [
  { key: "users", label: "Utilisateurs", icon: Users, path: "/users" },
  { key: "recipes", label: "Recettes", icon: Book, path: "/recipes" },
  { key: "lists", label: "Listes de courses", icon: ListTodo, path: "/shopping-lists?all=true" },
  { key: "ingredients", label: "Ingrédients", icon: Leaf, path: "/ingredients" },
]

export default function AdminUsers() {
  const { user: me, request } = useAuth()
  const [stats, setStats] = useState({})
  const [reloadKey, setReloadKey] = useState(0)
  const [error, setError] = useState("")
  const reload = () => setReloadKey((key) => key + 1)

  useEffect(() => {
    let cancelled = false
    Promise.all(
      STATS.map(({ key, path }) =>
        request(`${path}${path.includes("?") ? "&" : "?"}itemsPerPage=1`).then(({ status, data }) => [key, status === 200 ? data.total : null]),
      ),
    ).then((entries) => !cancelled && setStats(Object.fromEntries(entries)))
    return () => {
      cancelled = true
    }
  }, [request, reloadKey])

  // passe un user en admin ou en user
  async function toggleRole(user) {
    setError("")
    const { status, data } = await request(`/users/${user.id}`, {
      method: "PATCH",
      body: { role: user.role === "ADMIN" ? "USER" : "ADMIN" },
    })
    if (status !== 200) setError(data?.role?.[0] ?? "Changement de rôle impossible.")
    reload()
  }

  // supprime le user (ses recettes partent avec)
  async function remove(user) {
    const { status, data } = await request(`/users/${user.id}`, { method: "DELETE" })
    if (status !== 204) return data?.form?.[0] ?? "Suppression impossible."
    reload()
  }

  return (
    <>
      <PageHeader title="Administration" description="Vue d'ensemble de la plateforme et gestion des comptes." />

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map(({ key, label, icon: Icon }) => (
          <li key={key} className="flex flex-col gap-3 rounded-2xl bg-card p-5 shadow-card">
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              <Icon size={16} /> {label}
            </span>
            <span className="font-heading text-3xl font-medium tabular-nums">
              {stats[key] == null ? "–" : <NumberTicker value={stats[key]} locale="fr-FR" />}
            </span>
          </li>
        ))}
      </ul>

      <section aria-labelledby="users-title" className="flex flex-col gap-4">
        <h2 id="users-title" className="text-lg font-medium">Utilisateurs</h2>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <DataTable
          endpoint="/users"
          defaultSort="email"
          reloadKey={reloadKey}
          searchPlaceholder="Rechercher un email"
          empty={{ title: "Aucun utilisateur" }}
          columns={[
            {
              key: "email",
              label: "Email",
              sortable: true,
              render: (user) => (
                <span className="flex items-center gap-3 font-medium">
                  <span className="flex size-8 items-center justify-center rounded-full bg-brand-soft text-sm font-medium text-brand-ink uppercase">
                    {user.email[0]}
                  </span>
                  {user.email}
                </span>
              ),
            },
            {
              key: "role",
              label: "Rôle",
              sortable: true,
              render: (user) => (
                <span
                  className={cn(
                    "inline-flex h-6 items-center rounded-full px-2.5 text-xs font-medium",
                    user.role === "ADMIN" ? "bg-brand text-white" : "bg-muted text-muted-foreground",
                  )}
                >
                  {user.role === "ADMIN" ? "Admin" : "Membre"}
                </span>
              ),
            },
            {
              key: "createdAt",
              label: "Inscrit le",
              sortable: true,
              render: (user) => <time dateTime={user.createdAt} className="text-muted-foreground">{formatDate(user.createdAt)}</time>,
            },
          ]}
          selectable={(user) => user.id !== me.id}
          bulkActions={(items, clear) => (
            <BulkDelete
              items={items}
              clear={clear}
              onDone={reload}
              path={(user) => `/users/${user.id}`}
              title={items.length > 1 ? `Supprimer ${items.length} utilisateurs ?` : "Supprimer l'utilisateur ?"}
              description="Ils perdront leur compte, leurs recettes et leurs listes."
            />
          )}
          actions={(user) =>
            user.id === me.id ? (
              <span className="px-2 text-sm text-muted-foreground">Toi</span>
            ) : (
              <>
                <Button variant="outline" size="sm" onClick={() => toggleRole(user)}>
                  {user.role === "ADMIN" ? "Rétrograder" : "Promouvoir admin"}
                </Button>
                <ConfirmDialog
                  title="Supprimer cet utilisateur ?"
                  description={`${user.email} perdra son compte, ses recettes et ses listes.`}
                  onConfirm={() => remove(user)}
                  trigger={
                    <Button variant="ghost" size="icon" aria-label={`Supprimer ${user.email}`}>
                      <Trash size={16} />
                    </Button>
                  }
                />
              </>
            )
          }
        />
      </section>
    </>
  )
}
