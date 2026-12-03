import { useEffect, useState } from "react"
import Field, { selectClassName } from "@/components/field"
import { Globe, Lock, Plus, Trash } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/lib/auth"
import { fetchAll } from "@/lib/fetch-all"

const EMPTY = { title: "", description: "", imageUrl: "", steps: "", visibility: "PRIVATE", ingredients: [] }

// valeurs de depart (vide si c'est une nouvelle recette)
function initialValues(recipe) {
  if (!recipe) return EMPTY
  return {
    title: recipe.title,
    description: recipe.description,
    imageUrl: recipe.imageUrl ?? "",
    steps: recipe.steps,
    visibility: recipe.visibility,
    ingredients: recipe.ingredients.map((line) => ({ ingredientId: line.id, quantity: String(line.quantity) })),
  }
}

export default function RecipeForm({ recipe, onClose, onSaved }) {
  const { request } = useAuth()
  const [values, setValues] = useState(() => initialValues(recipe))
  const [catalogue, setCatalogue] = useState([])
  const [errors, setErrors] = useState({})
  const [pending, setPending] = useState(false)

  useEffect(() => {
    fetchAll(request, "/ingredients", { sort: "name" }).then(setCatalogue)
  }, [request])

  function set(key, value) {
    setValues((current) => ({ ...current, [key]: value }))
  }

  function setLine(index, key, value) {
    set("ingredients", values.ingredients.map((line, i) => (i === index ? { ...line, [key]: value } : line)))
  }

  // envoie la recette (creation ou modification)
  async function handleSubmit(event) {
    event.preventDefault()
    setPending(true)
    setErrors({})
    const body = {
      ...values,
      ingredients: values.ingredients
        .filter((line) => line.ingredientId)
        .map((line) => ({ ingredientId: line.ingredientId, quantity: Number(line.quantity) })),
    }
    const { status, data } = await request(recipe ? `/recipes/${recipe.id}` : "/recipes", {
      method: recipe ? "PATCH" : "POST",
      body,
    })
    setPending(false)
    if (status === 200 || status === 201) return onSaved(data)
    setErrors(status === 422 ? data : { form: ["Une erreur est survenue, réessaie."] })
  }

  // unité de l'ingredient (g, ml...)
  const unitOf = (id) => catalogue.find((ingredient) => ingredient.id === id)?.unit ?? ""

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{recipe ? "Modifier la recette" : "Nouvelle recette"}</DialogTitle>
          <DialogDescription>Une recette privée n'est visible que par toi.</DialogDescription>
        </DialogHeader>
        <form id="recipe-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Field id="recipe-title" label="Titre" errors={errors.title}>
            {(props) => <Input {...props} value={values.title} onChange={(event) => set("title", event.target.value)} />}
          </Field>
          <Field id="recipe-image" label="Photo" errors={errors.imageUrl} hint="Lien d'une image, en https">
            {(props) => (
              <Input {...props} type="url" inputMode="url" placeholder="https://…" value={values.imageUrl} onChange={(event) => set("imageUrl", event.target.value)} />
            )}
          </Field>
          <Field id="recipe-description" label="Description">
            {(props) => <Textarea {...props} rows={2} value={values.description} onChange={(event) => set("description", event.target.value)} />}
          </Field>

          <fieldset className="flex flex-col gap-2 rounded-xl bg-muted/60 p-3">
            <legend className="sr-only">Ingrédients</legend>
            <p aria-hidden="true" className="text-sm font-medium">Ingrédients</p>
            {values.ingredients.map((line, index) => (
              <div key={index} className="flex items-center gap-2">
                <Label htmlFor={`line-${index}`} className="sr-only">Ingrédient {index + 1}</Label>
                <select
                  id={`line-${index}`}
                  className={`${selectClassName} bg-card`}
                  value={line.ingredientId}
                  onChange={(event) => setLine(index, "ingredientId", event.target.value)}
                >
                  <option value="">Choisir…</option>
                  {catalogue.map((ingredient) => (
                    <option key={ingredient.id} value={ingredient.id}>{ingredient.name}</option>
                  ))}
                </select>
                <Input
                  type="number"
                  min="0"
                  step="any"
                  aria-label={`Quantité ${index + 1}`}
                  className="w-24 bg-card tabular-nums"
                  value={line.quantity}
                  onChange={(event) => setLine(index, "quantity", event.target.value)}
                />
                <span className="w-12 text-sm text-muted-foreground">{unitOf(line.ingredientId)}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Retirer l'ingrédient ${index + 1}`}
                  onClick={() => set("ingredients", values.ingredients.filter((_, i) => i !== index))}
                >
                  <Trash size={16} />
                </Button>
              </div>
            ))}
            {errors.ingredients && <p role="alert" className="text-sm text-destructive">{errors.ingredients[0]}</p>}
            <Button
              type="button"
              variant="outline"
              className="self-start"
              onClick={() => set("ingredients", [...values.ingredients, { ingredientId: "", quantity: "1" }])}
            >
              <Plus size={16} /> Ajouter un ingrédient
            </Button>
          </fieldset>

          <Field id="recipe-steps" label="Étapes" hint="Une étape par ligne">
            {(props) => <Textarea {...props} rows={5} value={values.steps} onChange={(event) => set("steps", event.target.value)} />}
          </Field>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">Visibilité</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {[
                { value: "PRIVATE", title: "Privée", text: "Visible par toi seul", icon: Lock },
                { value: "PUBLIC", title: "Publique", text: "Visible par tous les membres", icon: Globe },
              ].map(({ value, title, text, icon: Icon }) => (
                <label
                  key={value}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border bg-card p-3 has-checked:border-brand has-checked:bg-brand-soft has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
                >
                  <input
                    type="radio"
                    name="visibility"
                    value={value}
                    checked={values.visibility === value}
                    onChange={() => set("visibility", value)}
                    className="sr-only"
                  />
                  <Icon size={16} className="mt-0.5 text-brand-ink" />
                  <span className="flex flex-col">
                    <span className="text-sm font-medium">{title}</span>
                    <span className="text-xs text-muted-foreground">{text}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          {errors.form && <p role="alert" className="text-sm text-destructive">{errors.form[0]}</p>}
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button type="submit" form="recipe-form" disabled={pending}>
            {pending ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
