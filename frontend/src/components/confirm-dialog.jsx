import { useState } from "react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

/**
 * Confirmation générique avant une action destructive.
 * trigger : le bouton qui l'ouvre. onConfirm : async, peut renvoyer un message d'erreur à afficher.
 */
export default function ConfirmDialog({ trigger, title, description, confirmLabel = "Supprimer", onConfirm }) {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")

  async function handleConfirm(event) {
    event.preventDefault()
    setPending(true)
    setError("")
    const message = await onConfirm()
    setPending(false)
    if (message) setError(message)
    else setOpen(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={(next) => { setOpen(next); setError("") }}>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <AlertDialogFooter>
          <AlertDialogCancel>Annuler</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={handleConfirm} disabled={pending}>
            {pending ? "…" : confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
