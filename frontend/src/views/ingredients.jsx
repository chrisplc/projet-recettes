import { useState } from "react"
import ConfirmDialog from "@/components/confirm-dialog"
import BulkDelete from "@/components/bulk-delete"
import DataTable from "@/components/data-table"
import { EMPTY_IMAGES } from "@/lib/empty-images"
import Field from "@/components/field"
import { Leaf, Pen, Plus, Trash } from "@/components/icons"
import PageHeader from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/lib/auth"

const EMPTY = { name: "", unit: "g" }

// Catalogue partagé : tout le monde ajoute, seuls les admins modifient et suppriment
export default function Ingredients() {
  const { isAdmin, request } = useAuth()
  const [reloadKey, setReloadKey] = useState(0)
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [editing, setEditing] = useState(null)
  const [editForm, setEditForm] = useState(EMPTY)
  const [editErrors, setEditErrors] = useState({})
  const reload = () => setReloadKey((key) => key + 1)

  async function save(path, method, body, onError) {
    const { status, data } = await request(path, { method, body })
    if (status === 200 || status === 201) {
      reload()
      return true
    }
    onError(status === 409 ? { name: ["Cet ingrédient existe déjà"] } : status === 422 ? data : { form: ["Erreur, réessaie."] })
    return false
  }

  async function create(event) {
    event.preventDefault()
    setErrors({})
    if (await save("/ingredients", "POST", form, setErrors)) setForm(EMPTY)
  }

  async function update(event) {
    event.preventDefault()
    setEditErrors({})
    if (await save(`/ingredients/${editing.id}`, "PATCH", editForm, setEditErrors)) setEditing(null)
  }

  async function remove(ingredient) {
    const { status, data } = await request(`/ingredients/${ingredient.id}`, { method: "DELETE" })
    if (status === 422) return data.form?.[0] ?? "Ingrédient encore utilisé dans une recette ou une liste."
    if (status !== 204) return "Suppression impossible."
    reload()
  }

  return (
    <>
      <PageHeader
        title="Ingrédients"
        description={isAdmin ? "Le catalogue commun. Tu peux corriger ou retirer un ingrédient." : "Le catalogue commun à toutes les recettes. Ajoute ce qui manque."}
        actions={
          <form onSubmit={create} className="flex items-start gap-2">
            <div className="flex flex-col gap-1">
              <Label htmlFor="new-name" className="sr-only">Nom</Label>
              <Input
                id="new-name"
                placeholder="Nouvel ingrédient…"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? "new-name-error" : undefined}
                className="h-9 w-48 bg-card"
              />
              {errors.name && <p id="new-name-error" className="text-xs text-destructive">{errors.name[0]}</p>}
            </div>
            <Label htmlFor="new-unit" className="sr-only">Unité</Label>
            <Input
              id="new-unit"
              placeholder="Unité"
              value={form.unit}
              onChange={(event) => setForm({ ...form, unit: event.target.value })}
              className="h-9 w-24 bg-card"
            />
            <Button type="submit" size="lg">
              <Plus size={16} /> Ajouter
            </Button>
          </form>
        }
      />

      <DataTable
        endpoint="/ingredients"
        defaultSort="name"
        reloadKey={reloadKey}
        searchPlaceholder="Rechercher un ingrédient"
        itemsPerPage={12}
        empty={{ images: EMPTY_IMAGES.ingredients, title: "Catalogue vide", text: "Ajoute le premier ingrédient en haut à droite." }}
        columns={[
          {
            key: "name",
            label: "Nom",
            sortable: true,
            render: (ingredient) => (
              <span className="flex items-center gap-3 font-medium">
                <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <Leaf size={16} />
                </span>
                {ingredient.name}
              </span>
            ),
          },
          {
            key: "unit",
            label: "Unité",
            sortable: true,
            render: (ingredient) => <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">{ingredient.unit}</span>,
          },
        ]}
        selectable={isAdmin ? () => true : undefined}
        bulkActions={(items, clear) => (
          <BulkDelete
            items={items}
            clear={clear}
            onDone={reload}
            path={(ingredient) => `/ingredients/${ingredient.id}`}
            title={items.length > 1 ? `Supprimer ${items.length} ingrédients ?` : "Supprimer l'ingrédient ?"}
            description="Ils seront retirés du catalogue. Ceux qui servent encore dans une recette ou une liste resteront sélectionnés."
          />
        )}
        actions={
          isAdmin
            ? (ingredient) => (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Modifier ${ingredient.name}`}
                    onClick={() => {
                      setEditErrors({})
                      setEditForm({ name: ingredient.name, unit: ingredient.unit })
                      setEditing(ingredient)
                    }}
                  >
                    <Pen size={16} />
                  </Button>
                  <ConfirmDialog
                    title="Supprimer l'ingrédient ?"
                    description={`« ${ingredient.name} » sera retiré du catalogue. Impossible s'il sert dans une recette ou une liste.`}
                    onConfirm={() => remove(ingredient)}
                    trigger={
                      <Button variant="ghost" size="icon" aria-label={`Supprimer ${ingredient.name}`}>
                        <Trash size={16} />
                      </Button>
                    }
                  />
                </>
              )
            : undefined
        }
      />

      <Dialog open={Boolean(editing)} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier l'ingrédient</DialogTitle>
            <DialogDescription>Le changement s'applique à toutes les recettes et listes.</DialogDescription>
          </DialogHeader>
          <form id="edit-ingredient" onSubmit={update} className="flex flex-col gap-4">
            <Field id="edit-name" label="Nom" errors={editErrors.name}>
              {(props) => <Input {...props} value={editForm.name} onChange={(event) => setEditForm({ ...editForm, name: event.target.value })} />}
            </Field>
            <Field id="edit-unit" label="Unité" errors={editErrors.unit} hint="g, ml, pièce…">
              {(props) => <Input {...props} value={editForm.unit} onChange={(event) => setEditForm({ ...editForm, unit: event.target.value })} />}
            </Field>
            {editErrors.form && <p role="alert" className="text-sm text-destructive">{editErrors.form[0]}</p>}
          </form>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Annuler</Button>
            <Button type="submit" form="edit-ingredient">Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
