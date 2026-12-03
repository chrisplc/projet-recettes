import { useEffect, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ChevronDownIcon, ChevronLeft, ChevronRight, ChevronUpIcon, Magnifier, XIcon } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import Empty from "@/components/empty"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useAuth } from "@/lib/auth"
import { cn } from "@/lib/utils"

/**
 * Liste générique branchée sur n'importe quelle route paginée de l'API ({ items, total, page, itemsPerPage }).
 * Recherche, tri et pagination se font côté serveur, pareil pour les deux affichages.
 *
 * columns : [{ key, label, sortable?, align?, render?(item) }]
 * endpoint : "/recipes", "/ingredients"... params : paramètres de requête en plus ({ mine: "true" })
 * actions?(item) : boutons de la dernière colonne.
 * layout : "table" (par défaut) ou "grid", avec renderCard(item) pour la grille.
 * toolbar : contrôles en plus à côté du champ de recherche. reloadKey : le changer pour recharger.
 * empty : { images, title, text, action } affiché quand la liste est vide.
 * selectable?(item) : ajoute une colonne de cases à cocher (affichage table) pour les éléments où elle renvoie true.
 * bulkActions?(selectedItems, clear) : boutons de la barre flottante quand des lignes sont sélectionnées.
 */
export default function DataTable({
  endpoint,
  columns,
  params = {},
  actions,
  defaultSort,
  searchPlaceholder = "Rechercher…",
  empty = { title: "Aucun élément" },
  itemsPerPage = 10,
  reloadKey = 0,
  layout = "table",
  renderCard,
  toolbar,
  selectable,
  bulkActions,
}) {
  const { request } = useAuth()
  const reduce = useReducedMotion()
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [sort, setSort] = useState(defaultSort)
  const [page, setPage] = useState(1)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(false)
  // Des ids, pas des items : après un rechargement, les lignes disparues sortent toutes seules de la sélection
  const [selected, setSelected] = useState([])

  // On attend que l'utilisateur arrête de taper avant d'appeler l'API
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [search])

  const paramsKey = JSON.stringify(params)

  useEffect(() => {
    let cancelled = false
    const query = new URLSearchParams({
      ...JSON.parse(paramsKey),
      page: String(page),
      itemsPerPage: String(itemsPerPage),
      ...(sort ? { sort } : {}),
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
    })
    request(`${endpoint}?${query}`)
      .then(({ status, data }) => {
        if (cancelled) return
        setError(status !== 200)
        if (status === 200) setResult(data)
      })
      .catch(() => !cancelled && setError(true))
    return () => {
      cancelled = true
    }
  }, [request, endpoint, paramsKey, page, itemsPerPage, sort, debouncedSearch, reloadKey])

  function toggleSort(key) {
    setPage(1)
    setSort((current) => (current === key ? `-${key}` : key))
  }

  const pageCount = result ? Math.max(1, Math.floor(result.total / result.itemsPerPage)) : 1
  const isEmpty = !error && result?.items.length === 0
  const emptyText = debouncedSearch ? `Aucun résultat pour « ${debouncedSearch} ».` : empty.text

  const canSelect = Boolean(selectable) && layout === "table"
  const selectableItems = canSelect && result ? result.items.filter(selectable) : []
  const selectedItems = selectableItems.filter((item) => selected.includes(item.id))
  const allState = selectedItems.length === 0 ? false : selectedItems.length === selectableItems.length ? true : "indeterminate"
  const clearSelection = () => setSelected([])
  const toggleRow = (id, on) => setSelected((current) => (on ? [...current, id] : current.filter((value) => value !== id)))
  const columnCount = columns.length + (actions ? 1 : 0) + (canSelect ? 1 : 0)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Magnifier size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="h-9 bg-card pl-9"
          />
        </div>
        {toolbar && <div className="flex flex-wrap items-center gap-2">{toolbar}</div>}
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          Impossible de charger les données. Vérifie que le serveur tourne.
        </p>
      )}

      {isEmpty && (
        <Empty images={empty.images} title={debouncedSearch ? "Aucun résultat" : empty.title} text={emptyText} action={debouncedSearch ? null : empty.action} />
      )}

      {!error && !isEmpty && layout === "grid" && (
        <ul aria-busy={!result} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {result
            ? result.items.map((item) => <li key={item.id}>{renderCard(item)}</li>)
            : Array.from({ length: 6 }, (_, i) => <li key={i} className="h-64 animate-pulse rounded-2xl bg-muted" />)}
        </ul>
      )}

      {!error && !isEmpty && layout === "table" && (
        <div className="overflow-x-auto rounded-2xl bg-card shadow-card">
          <Table>
            <TableHeader className="bg-muted/60">
              <TableRow className="hover:bg-transparent">
                {canSelect && (
                  <TableHead className="h-10 w-10 pl-4">
                    <Checkbox
                      checked={allState}
                      disabled={selectableItems.length === 0}
                      onCheckedChange={() => setSelected(allState === true ? [] : selectableItems.map((item) => item.id))}
                      aria-label="Tout sélectionner sur cette page"
                    />
                  </TableHead>
                )}
                {columns.map((column) => (
                  <TableHead
                    key={column.key}
                    aria-sort={sortState(sort, column.key)}
                    className={cn("h-10 text-xs font-medium text-muted-foreground first:pl-4", column.align === "right" && "text-right")}
                  >
                    {column.sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(column.key)}
                        className="inline-flex items-center gap-1 rounded hover:text-foreground"
                      >
                        {column.label}
                        <SortIcon state={sortState(sort, column.key)} />
                      </button>
                    ) : (
                      column.label
                    )}
                  </TableHead>
                ))}
                {actions && <TableHead className="h-10 pr-4 text-right text-xs font-medium text-muted-foreground">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {!result &&
                Array.from({ length: 4 }, (_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={columnCount} className="py-4 pl-4">
                      <span className="block h-4 w-1/3 animate-pulse rounded-full bg-muted" />
                    </TableCell>
                  </TableRow>
                ))}
              {result?.items.map((item) => (
                <TableRow key={item.id} data-state={selected.includes(item.id) ? "selected" : undefined} className="data-[state=selected]:bg-brand-soft/50">
                  {canSelect && (
                    <TableCell className="w-10 py-3 pl-4">
                      {selectable(item) && (
                        <Checkbox
                          checked={selected.includes(item.id)}
                          onCheckedChange={(checked) => toggleRow(item.id, checked === true)}
                          aria-label={`Sélectionner ${item.title ?? item.name ?? item.email ?? "la ligne"}`}
                        />
                      )}
                    </TableCell>
                  )}
                  {columns.map((column) => (
                    <TableCell key={column.key} className={cn("py-3 first:pl-4", column.align === "right" && "text-right")}>
                      {column.render ? column.render(item) : item[column.key]}
                    </TableCell>
                  ))}
                  {actions && (
                    <TableCell className="py-2 pr-4">
                      <div className="flex justify-end gap-1">{actions(item)}</div>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <AnimatePresence>
        {bulkActions && selectedItems.length > 0 && (
          <motion.div
            role="region"
            aria-label="Actions sur la sélection"
            initial={reduce ? false : { opacity: 0, y: 16, filter: "blur(2px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: 8, transition: { duration: 0.15, ease: [0.22, 1, 0.36, 1] } }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-6 z-40 mx-auto flex w-fit items-center gap-1 rounded-full bg-foreground p-1.5 ps-4 text-sm text-white shadow-pop"
          >
            <span className="pe-2 font-medium tabular-nums">
              {selectedItems.length} sélectionné{selectedItems.length > 1 ? "s" : ""}
            </span>
            <span aria-hidden="true" className="h-4 w-px bg-white/20" />
            {bulkActions(selectedItems, clearSelection)}
            <button
              type="button"
              onClick={clearSelection}
              aria-label="Annuler la sélection"
              className="flex size-8 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
            >
              <XIcon size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {result && !isEmpty && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span className="tabular-nums">
            {result.total} résultat{result.total > 1 ? "s" : ""}
          </span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={() => setPage(page - 1)} disabled={page <= 1} aria-label="Page précédente">
              <ChevronLeft size={16} />
            </Button>
            <span className="min-w-20 text-center tabular-nums">
              {page} / {pageCount}
            </span>
            <Button variant="outline" size="icon" onClick={() => setPage(page + 1)} disabled={page >= pageCount} aria-label="Page suivante">
              <ChevronRight size={16} />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

function sortState(sort, key) {
  if (sort === key) return "ascending"
  if (sort === `-${key}`) return "descending"
  return undefined
}

function SortIcon({ state }) {
  if (state === "ascending") return <ChevronUpIcon size={14} />
  if (state === "descending") return <ChevronDownIcon size={14} />
  return <ChevronDownIcon size={14} className="opacity-30" />
}
