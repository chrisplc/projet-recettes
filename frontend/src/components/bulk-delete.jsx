import ConfirmDialog from "@/components/confirm-dialog"
import { Trash } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth"

/**
 * Bouton "Supprimer" de la barre de sélection du DataTable.
 * Supprime un par un avec les routes existantes. Les lignes en échec restent sélectionnées et la fenêtre indique combien.
 */
export default function BulkDelete({ items, clear, title, description, path, onDone }) {
  const { request } = useAuth()

  async function run() {
    let failed = 0
    for (const item of items) {
      const { status } = await request(path(item), { method: "DELETE" })
      if (status !== 204) failed += 1
    }
    onDone()
    if (!failed) return clear()
    return failed === items.length ? "Aucune suppression n'a abouti." : `${failed} sur ${items.length} n'ont pas pu être supprimés.`
  }

  return (
    <ConfirmDialog
      title={title}
      description={description}
      onConfirm={run}
      trigger={
        <Button size="sm" variant="ghost" className="h-8 rounded-full text-white hover:bg-white/10 hover:text-white">
          <Trash size={14} /> Supprimer
        </Button>
      }
    />
  )
}
