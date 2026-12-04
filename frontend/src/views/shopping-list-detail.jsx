import { useCallback, useEffect, useState } from "react"
import { selectClassName } from "@/components/field"
import { ChevronLeft, ListTodo, Plus, ReceiptIcon, Trash } from "@/components/icons"
import { Link } from "@/components/link"
import PageHeader from "@/components/page-header"
import Receipt from "@/components/receipt"
import Segmented from "@/components/segmented"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import Empty from "@/components/empty"
import { EMPTY_IMAGES } from "@/lib/empty-images"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/lib/auth"
import { fetchAll } from "@/lib/fetch-all"
import { cn } from "@/lib/utils"

export default function ShoppingListDetail({ id }) {
  const { user, request } = useAuth()
  const [list, setList] = useState(undefined)
  const [catalogue, setCatalogue] = useState([])
  const [ingredientId, setIngredientId] = useState("")
  const [quantity, setQuantity] = useState("1")
  const [error, setError] = useState("")
  const [view, setView] = useState("list")

  // recharge la liste depuis l'api
  const load = useCallback(async () => {
    const { status, data } = await request(`/shopping-lists/${id}`)
    setList(status === 200 ? data : null)
  }, [id, request])

  useEffect(() => {
    request(`/shopping-lists/${id}`).then(({ status, data }) => setList(status === 200 ? data : null))
    fetchAll(request, "/ingredients", { sort: "name" }).then((all) => {
      setCatalogue(all)
      setIngredientId(all[0]?.id ?? "")
    })
  }, [id, request])

  // envoie la modif puis recharge la liste
  async function write(path, method, body) {
    setError("")
    const { status, data } = await request(path, { method, body })
    if (status === 200 || status === 201) return setList(data)
    if (status === 204) return load()
    setError(Object.values(data ?? {})[0]?.[0] ?? "Action impossible.")
  }

  if (list === undefined) {
    return (
      <div aria-busy="true" className="flex flex-col gap-4">
        <span className="h-8 w-1/3 animate-pulse rounded-full bg-muted" />
        <span className="h-48 animate-pulse rounded-2xl bg-muted" />
      </div>
    )
  }
  if (list === null) {
    return (
      <Empty images={EMPTY_IMAGES.missing}
          title="Liste introuvable"
          text="Elle n'existe pas ou ne t'appartient pas."
          action={
            <Button asChild variant="outline">
              <Link to="/listes">Retour aux listes</Link>
            </Button>
          }
        />
    )
  }

  const isOwner = list.ownerId === user.id
  const done = list.items.filter((item) => item.checked).length
  const total = list.items.length
  // pourcentage d'articles cochés
  const progress = total ? Math.round((done / total) * 100) : 0
  // les articles cochés vont en bas
  const items = [...list.items].sort((a, b) => Number(a.checked) - Number(b.checked))
  const toggle = (item, checked = !item.checked) => write(`/shopping-lists/${id}/items/${item.id}`, "PATCH", { checked })

  return (
    <>
      <PageHeader
        title={list.name}
        description={isOwner ? "Coche ce que tu as déjà mis dans le panier." : `Liste de ${list.owner?.email}, en lecture seule.`}
        actions={
          <Segmented
            label="Affichage"
            value={view}
            onChange={setView}
            options={[
              { value: "list", label: "Liste", icon: ListTodo },
              { value: "receipt", label: "Ticket", icon: ReceiptIcon },
            ]}
          />
        }
      >
        <Link to="/listes" className="mb-2 inline-flex w-fit items-center gap-1 rounded text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft size={14} /> Listes de courses
        </Link>
      </PageHeader>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        {view === "receipt" ? (
          <Receipt list={list} items={items} isOwner={isOwner} onToggle={(item) => toggle(item)} />
        ) : (
        <section aria-labelledby="items-title" className="overflow-hidden rounded-2xl bg-card shadow-card">
          <div className="flex flex-col gap-3 border-b p-5">
            <div className="flex items-baseline justify-between">
              <h2 id="items-title" className="text-lg font-medium">Articles</h2>
              <span className="text-sm text-muted-foreground tabular-nums">
                {done} / {total} pris
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Progression des courses"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-1.5 overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full rounded-full bg-brand motion-safe:transition-[width] motion-safe:duration-(--duration-fast) motion-safe:ease-(--ease-smooth-out)"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {total === 0 ? (
            <div className="p-5">
              <Empty images={EMPTY_IMAGES.lists} title="Liste vide" text="Ajoute un ingrédient à droite, ou une recette entière depuis sa page." />
            </div>
          ) : (
            <ul className="flex flex-col divide-y">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-2 pe-3 hover:bg-muted/40">
                  <Label
                    htmlFor={`item-${item.id}`}
                    className={cn("flex min-h-14 flex-1 cursor-pointer items-center gap-3.5 ps-5 text-base font-normal", !isOwner && "cursor-default")}
                  >
                    <Checkbox
                      id={`item-${item.id}`}
                      checked={item.checked}
                      disabled={!isOwner}
                      onCheckedChange={(checked) => toggle(item, checked === true)}
                      className="size-5 rounded-md"
                    />
                    <span className={cn("flex-1", item.checked && "text-muted-foreground line-through")}>{item.Ingredient.name}</span>
                    <span className={cn("text-sm tabular-nums", item.checked ? "text-muted-foreground" : "font-medium")}>
                      {item.quantity} {item.Ingredient.unit}
                    </span>
                  </Label>
                  {isOwner && (
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Retirer ${item.Ingredient.name}`}
                      onClick={() => write(`/shopping-lists/${id}/items/${item.id}`, "DELETE")}
                    >
                      <Trash size={16} />
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
        )}

        {isOwner && (
          <aside className="flex flex-col gap-3 rounded-2xl bg-card p-5 shadow-card lg:sticky lg:top-8">
            <h2 className="font-medium">Ajouter un article</h2>
            <form
              onSubmit={(event) => {
                event.preventDefault()
                write(`/shopping-lists/${id}/items`, "POST", { ingredientId, quantity: Number(quantity) })
              }}
              className="flex flex-col gap-3"
            >
              <div className="flex flex-col gap-2">
                <Label htmlFor="item-ingredient">Ingrédient</Label>
                <select id="item-ingredient" className={selectClassName} value={ingredientId} onChange={(event) => setIngredientId(event.target.value)}>
                  {catalogue.map((ingredient) => (
                    <option key={ingredient.id} value={ingredient.id}>{ingredient.name} ({ingredient.unit})</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="item-quantity">Quantité</Label>
                <Input id="item-quantity" type="number" min="0" step="any" className="tabular-nums" value={quantity} onChange={(event) => setQuantity(event.target.value)} />
              </div>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit">
                <Plus size={16} /> Ajouter
              </Button>
            </form>
            <p className="text-xs text-muted-foreground">
              Un ingrédient déjà présent voit sa quantité augmenter.
            </p>
          </aside>
        )}
      </div>
    </>
  )
}
