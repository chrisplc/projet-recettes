import { useState } from "react"
import BulkDelete from "@/components/bulk-delete"
import ConfirmDialog from "@/components/confirm-dialog"
import DataTable from "@/components/data-table"
import { EMPTY_IMAGES } from "@/lib/empty-images"
import { Grid, Plus, TableRows, Trash } from "@/components/icons"
import { Link } from "@/components/link"
import PageHeader from "@/components/page-header"
import RecipeImage from "@/components/recipe-image"
import Segmented from "@/components/segmented"
import VisibilityBadge from "@/components/visibility-badge"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth"
import RecipeForm from "@/views/recipe-form"

// lit la vue (mes recettes ou toutes) dans l'url
function readView() {
  try {
    return localStorage.getItem("recipes-view") ?? "table"
  } catch {
    return "table"
  }
}

const formatDate = (value) => new Date(value).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })

export default function Recipes({ onOpen }) {
  const { user, isAdmin, request } = useAuth()
  const [scope, setScope] = useState("all")
  const [view, setView] = useState(readView)
  const [formOpen, setFormOpen] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const reload = () => setReloadKey((key) => key + 1)

  function changeView(next) {
    setView(next)
    try {
      localStorage.setItem("recipes-view", next)
    } catch {
    }
  }

  // suprime la recette puis recharge
  async function remove(recipe) {
    const { status } = await request(`/recipes/${recipe.id}`, { method: "DELETE" })
    if (status !== 204) return "Suppression impossible."
    reload()
  }

  // publie ou depublie la recette
  async function toggleVisibility(recipe) {
    await request(`/recipes/${recipe.id}`, {
      method: "PATCH",
      body: { visibility: recipe.visibility === "PUBLIC" ? "PRIVATE" : "PUBLIC" },
    })
    reload()
  }

  function rowActions(recipe) {
    const isOwner = recipe.authorId === user.id
    return (
      <>
        {isAdmin && !isOwner && (
          <Button variant="outline" size="sm" onClick={() => toggleVisibility(recipe)}>
            {recipe.visibility === "PUBLIC" ? "Dépublier" : "Publier"}
          </Button>
        )}
        {(isOwner || isAdmin) && (
          <ConfirmDialog
            title="Supprimer la recette ?"
            description={`« ${recipe.title} » sera supprimée définitivement, avec ses ingrédients.`}
            onConfirm={() => remove(recipe)}
            trigger={
              <Button variant="ghost" size="icon" aria-label={`Supprimer ${recipe.title}`}>
                <Trash size={16} />
              </Button>
            }
          />
        )}
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Recettes"
        description={isAdmin ? "Toutes les recettes de la plateforme." : "Tes recettes et celles que les autres ont partagées."}
        actions={
          <Button onClick={() => setFormOpen(true)}>
            <Plus size={16} /> Nouvelle recette
          </Button>
        }
      />

      <DataTable
        endpoint="/recipes"
        params={scope === "mine" ? { mine: "true" } : {}}
        defaultSort="-createdAt"
        reloadKey={reloadKey}
        layout={view}
        searchPlaceholder="Rechercher une recette"
        itemsPerPage={view === "grid" ? 9 : 10}
        empty={{
          images: EMPTY_IMAGES.recipes,
          title: scope === "mine" ? "Pas encore de recette" : "Aucune recette",
          text: "Crée ta première recette, elle restera privée tant que tu ne la publies pas.",
          action: (
            <Button onClick={() => setFormOpen(true)}>
              <Plus size={16} /> Nouvelle recette
            </Button>
          ),
        }}
        toolbar={
          <>
            <Segmented
              label="Filtrer les recettes"
              value={scope}
              onChange={setScope}
              options={[
                { value: "all", label: "Toutes" },
                { value: "mine", label: "Les miennes" },
              ]}
            />
            <Segmented
              label="Affichage"
              value={view}
              onChange={changeView}
              options={[
                { value: "table", label: "Tableau", icon: TableRows, iconOnly: true },
                { value: "grid", label: "Grille", icon: Grid, iconOnly: true },
              ]}
            />
          </>
        }
        columns={[
          {
            key: "title",
            label: "Recette",
            sortable: true,
            render: (recipe) => (
              <Link to={`/recettes/${recipe.id}`} className="flex items-center gap-3 rounded-lg font-medium hover:text-brand-ink">
                <RecipeImage src={recipe.imageUrl} className="size-10 shrink-0 rounded-lg" />
                <span className="line-clamp-1">{recipe.title}</span>
              </Link>
            ),
          },
          { key: "author", label: "Auteur", render: (recipe) => <span className="text-muted-foreground">{recipe.author?.email}</span> },
          { key: "visibility", label: "Visibilité", sortable: true, render: (recipe) => <VisibilityBadge visibility={recipe.visibility} /> },
          {
            key: "createdAt",
            label: "Créée le",
            sortable: true,
            render: (recipe) => <time dateTime={recipe.createdAt} className="text-muted-foreground">{formatDate(recipe.createdAt)}</time>,
          },
        ]}
        actions={rowActions}
        selectable={(recipe) => isAdmin || recipe.authorId === user.id}
        bulkActions={(items, clear) => (
          <BulkDelete
            items={items}
            clear={clear}
            onDone={reload}
            path={(recipe) => `/recipes/${recipe.id}`}
            title={items.length > 1 ? `Supprimer ${items.length} recettes ?` : "Supprimer la recette ?"}
            description="Elles seront supprimées définitivement, avec leurs ingrédients."
          />
        )}
        renderCard={(recipe) => (
          <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-card shadow-card hover:shadow-card-hover">
            <RecipeImage src={recipe.imageUrl} className="aspect-[4/3]" />
            <div className="flex flex-1 flex-col gap-2 p-4">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-heading text-lg leading-snug font-medium">
                  <Link to={`/recettes/${recipe.id}`} className="after:absolute after:inset-0">
                    {recipe.title}
                  </Link>
                </h2>
                <VisibilityBadge visibility={recipe.visibility} />
              </div>
              {recipe.description && <p className="line-clamp-2 text-sm text-muted-foreground">{recipe.description}</p>}
              <div className="mt-auto flex items-center justify-between gap-2 pt-2 text-xs text-muted-foreground">
                <span className="truncate">{recipe.author?.email}</span>
                <div className="relative z-10 flex gap-1">{rowActions(recipe)}</div>
              </div>
            </div>
          </article>
        )}
      />

      {formOpen && (
        <RecipeForm
          recipe={null}
          onClose={() => setFormOpen(false)}
          onSaved={(recipe) => {
            setFormOpen(false)
            onOpen(recipe.id)
          }}
        />
      )}
    </>
  )
}
