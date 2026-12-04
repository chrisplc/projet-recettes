import { useState } from "react"
import BulkDelete from "@/components/bulk-delete"
import ConfirmDialog from "@/components/confirm-dialog"
import DataTable from "@/components/data-table"
import { EMPTY_IMAGES } from "@/lib/empty-images"
import { ListTodo, Plus, Trash } from "@/components/icons"
import { Link } from "@/components/link"
import PageHeader from "@/components/page-header"
import Segmented from "@/components/segmented"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/lib/auth"

const formatDate = (value) => new Date(value).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })

export default function ShoppingLists({ onOpen }) {
  const { isAdmin, request } = useAuth()
  const [scope, setScope] = useState("mine")
  const [name, setName] = useState("")
  const [error, setError] = useState("")
  const [reloadKey, setReloadKey] = useState(0)
  const reload = () => setReloadKey((key) => key + 1)
  const all = scope === "all"

  // cree une nouvelle liste
  async function create(event) {
    event.preventDefault()
    setError("")
    const { status, data } = await request("/shopping-lists", { method: "POST", body: { name } })
    if (status === 201) return onOpen(data.id)
    setError(status === 422 ? (data.name?.[0] ?? "Nom invalide.") : "Erreur, réessaie.")
  }

  // supprime la liste
  async function remove(list) {
    const { status } = await request(`/shopping-lists/${list.id}`, { method: "DELETE" })
    if (status !== 204) return "Suppression impossible."
    reload()
  }

  return (
    <>
      <PageHeader
        title="Listes de courses"
        description="Tes listes restent privées. Ajoute une recette entière depuis sa page."
        actions={
          <form onSubmit={create} className="flex items-start gap-2">
            <div className="flex flex-col gap-1">
              <Label htmlFor="list-name" className="sr-only">Nom de la nouvelle liste</Label>
              <Input
                id="list-name"
                placeholder="Nouvelle liste…"
                value={name}
                onChange={(event) => setName(event.target.value)}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "list-name-error" : undefined}
                className="h-9 w-56 bg-card"
              />
              {error && <p id="list-name-error" className="text-xs text-destructive">{error}</p>}
            </div>
            <Button type="submit" size="lg">
              <Plus size={16} /> Créer
            </Button>
          </form>
        }
      />

      <DataTable
        endpoint="/shopping-lists"
        params={all ? { all: "true" } : {}}
        defaultSort="-createdAt"
        reloadKey={reloadKey}
        searchPlaceholder="Rechercher une liste"
        empty={{
          images: EMPTY_IMAGES.lists,
          title: "Aucune liste",
          text: "Donne un nom à ta première liste, en haut à droite.",
        }}
        toolbar={
          isAdmin && (
            <Segmented
              label="Filtrer les listes"
              value={scope}
              onChange={setScope}
              options={[
                { value: "mine", label: "Les miennes" },
                { value: "all", label: "Toutes" },
              ]}
            />
          )
        }
        columns={[
          {
            key: "name",
            label: "Nom",
            sortable: true,
            render: (list) => (
              <Link to={`/listes/${list.id}`} className="flex items-center gap-3 rounded-lg font-medium hover:text-brand-ink">
                <span className="flex size-8 items-center justify-center rounded-lg bg-brand-soft text-brand-ink">
                  <ListTodo size={16} />
                </span>
                {list.name}
              </Link>
            ),
          },
          ...(all ? [{ key: "owner", label: "Propriétaire", render: (list) => <span className="text-muted-foreground">{list.owner?.email}</span> }] : []),
          {
            key: "createdAt",
            label: "Créée le",
            sortable: true,
            render: (list) => <time dateTime={list.createdAt} className="text-muted-foreground">{formatDate(list.createdAt)}</time>,
          },
        ]}
        selectable={() => true}
        bulkActions={(items, clear) => (
          <BulkDelete
            items={items}
            clear={clear}
            onDone={reload}
            path={(list) => `/shopping-lists/${list.id}`}
            title={items.length > 1 ? `Supprimer ${items.length} listes ?` : "Supprimer la liste ?"}
            description="Les listes et tous leurs articles seront supprimés."
          />
        )}
        actions={(list) => (
          <ConfirmDialog
            title="Supprimer la liste ?"
            description={`« ${list.name} » et tous ses articles seront supprimés.`}
            onConfirm={() => remove(list)}
            trigger={
              <Button variant="ghost" size="icon" aria-label={`Supprimer ${list.name}`}>
                <Trash size={16} />
              </Button>
            }
          />
        )}
      />
    </>
  )
}
