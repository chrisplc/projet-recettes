import { useEffect, useState } from "react"
import { selectClassName } from "@/components/field"
import { ChevronLeft, ListTodo, Pen } from "@/components/icons"
import { Link } from "@/components/link"
import PageHeader from "@/components/page-header"
import RecipeImage from "@/components/recipe-image"
import VisibilityBadge from "@/components/visibility-badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import Empty from "@/components/empty"
import { EMPTY_IMAGES } from "@/lib/empty-images"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/lib/auth"
import { fetchAll } from "@/lib/fetch-all"
import { cn } from "@/lib/utils"
import RecipeForm from "@/views/recipe-form"

export default function RecipeDetail({ id }) {
  const { user, request } = useAuth()
  const [recipe, setRecipe] = useState(undefined)
  const [lists, setLists] = useState([])
  const [listId, setListId] = useState("")
  const [notice, setNotice] = useState("")
  const [editing, setEditing] = useState(false)
  const [have, setHave] = useState([])

  useEffect(() => {
    request(`/recipes/${id}`).then(({ status, data }) => setRecipe(status === 200 ? data : null))
    fetchAll(request, "/shopping-lists").then((all) => {
      setLists(all)
      setListId(all[0]?.id ?? "")
    })
  }, [id, request])

  // ajoute les ingredients qui manquent dans la liste choisie
  async function addToList() {
    const list = lists.find((item) => item.id === listId)
    const missing = recipe.ingredients.filter((ingredient) => !have.includes(ingredient.id))
    let ok
    if (have.length === 0) {
      ok = (await request(`/shopping-lists/${listId}/recipes/${id}`, { method: "POST" })).status === 201
    } else {
      ok = true
      for (const ingredient of missing) {
        const { status } = await request(`/shopping-lists/${listId}/items`, {
          method: "POST",
          body: { ingredientId: ingredient.id, quantity: ingredient.quantity },
        })
        ok &&= status === 201
      }
    }
    setNotice(ok ? `${missing.length} ingrédient${missing.length > 1 ? "s" : ""} ajouté${missing.length > 1 ? "s" : ""} à « ${list?.name} ».` : "Ajout impossible.")
  }

  const back = (
    <Link to="/recettes" className="mb-2 inline-flex w-fit items-center gap-1 rounded text-sm text-muted-foreground hover:text-foreground">
      <ChevronLeft size={14} /> Recettes
    </Link>
  )

  if (recipe === undefined) {
    return (
      <div aria-busy="true" className="flex flex-col gap-6">
        <span className="h-8 w-1/3 animate-pulse rounded-full bg-muted" />
        <span className="aspect-[21/9] animate-pulse rounded-2xl bg-muted" />
      </div>
    )
  }
  if (recipe === null) {
    return (
      <Empty images={EMPTY_IMAGES.missing}
          title="Recette introuvable"
          text="Elle n'existe pas ou elle est privée."
          action={
            <Button asChild variant="outline">
              <Link to="/recettes">Retour aux recettes</Link>
            </Button>
          }
        />
    )
  }

  const isOwner = recipe.authorId === user.id
  // une etape par ligne
  const steps = recipe.steps.split("\n").filter((step) => step.trim())
  const missingCount = recipe.ingredients.length - have.length

  return (
    <>
      <PageHeader
        title={recipe.title}
        description={recipe.description}
        actions={
          isOwner && (
            <Button variant="outline" onClick={() => setEditing(true)}>
              <Pen size={16} /> Modifier
            </Button>
          )
        }
      >
        {back}
        <div className="mb-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <VisibilityBadge visibility={recipe.visibility} />
          <span>par {isOwner ? "toi" : recipe.author?.email}</span>
        </div>
      </PageHeader>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="flex flex-col gap-6">
          {recipe.imageUrl && <RecipeImage src={recipe.imageUrl} alt={recipe.title} eager className="aspect-[16/9] rounded-2xl shadow-card" />}

          <section aria-labelledby="steps-title" className="rounded-2xl bg-card p-6 shadow-card">
            <h2 id="steps-title" className="mb-4 text-lg font-medium">Préparation</h2>
            {steps.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucune étape pour l'instant.</p>
            ) : (
              <ol className="flex flex-col gap-4">
                {steps.map((step, index) => (
                  <li key={index} className="flex gap-4">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-medium text-brand-ink tabular-nums">
                      {index + 1}
                    </span>
                    <p className="max-w-prose pt-0.5 text-pretty">{step}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-8">
          <section aria-labelledby="ingredients-title" className="rounded-2xl bg-card p-5 shadow-card">
            <div className="flex items-baseline justify-between">
              <h2 id="ingredients-title" className="text-lg font-medium">Ingrédients</h2>
              <span className="text-sm text-muted-foreground tabular-nums">{recipe.ingredients.length}</span>
            </div>
            {recipe.ingredients.length > 0 && <p className="mt-1 mb-3 text-sm text-muted-foreground">Coche ce que tu as déjà.</p>}
            {recipe.ingredients.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucun ingrédient.</p>
            ) : (
              <ul className="flex flex-col divide-y">
                {recipe.ingredients.map((ingredient) => {
                  const owned = have.includes(ingredient.id)
                  return (
                    <li key={ingredient.id}>
                      <Label htmlFor={`have-${ingredient.id}`} className="flex cursor-pointer items-center gap-3 py-2.5 text-sm font-normal">
                        <Checkbox
                          id={`have-${ingredient.id}`}
                          checked={owned}
                          onCheckedChange={(checked) =>
                            setHave((current) => (checked === true ? [...current, ingredient.id] : current.filter((value) => value !== ingredient.id)))
                          }
                          className="size-5 rounded-md"
                        />
                        <span className={cn("flex-1", owned && "text-muted-foreground line-through")}>{ingredient.name}</span>
                        <span className="text-muted-foreground tabular-nums">
                          {ingredient.quantity} {ingredient.unit}
                        </span>
                      </Label>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          {recipe.ingredients.length > 0 && (
            <section aria-labelledby="add-title" className="flex flex-col gap-3 rounded-2xl bg-card p-5 shadow-card">
              <h2 id="add-title" className="flex items-center gap-2 font-medium">
                <ListTodo size={16} className="text-brand" /> Ajouter aux courses
              </h2>
              {lists.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Crée d'abord une{" "}
                  <Link to="/listes" className="font-medium text-brand-ink underline-offset-4 hover:underline">
                    liste de courses
                  </Link>
                  .
                </p>
              ) : (
                <>
                  <Label htmlFor="add-to-list" className="sr-only">Liste de courses</Label>
                  <select id="add-to-list" className={selectClassName} value={listId} onChange={(event) => setListId(event.target.value)}>
                    {lists.map((list) => (
                      <option key={list.id} value={list.id}>{list.name}</option>
                    ))}
                  </select>
                  <Button onClick={addToList} disabled={missingCount === 0}>
                    {missingCount === 0
                      ? "Tu as déjà tout"
                      : have.length === 0
                        ? `Ajouter ${missingCount > 1 ? `les ${missingCount} ingrédients` : "l'ingrédient"}`
                        : `Ajouter ${missingCount > 1 ? `les ${missingCount} manquants` : "le manquant"}`}
                  </Button>
                </>
              )}
              {notice && <p role="status" className="text-sm text-muted-foreground">{notice}</p>}
            </section>
          )}
        </aside>
      </div>

      {editing && (
        <RecipeForm
          recipe={recipe}
          onClose={() => setEditing(false)}
          onSaved={(saved) => {
            setEditing(false)
            setRecipe(saved)
          }}
        />
      )}
    </>
  )
}
