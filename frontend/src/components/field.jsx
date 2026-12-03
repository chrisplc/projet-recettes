import { Label } from "@/components/ui/label"

export const selectClassName =
  "h-8 w-full rounded-full border border-input bg-transparent px-3.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"

/**
 * Label + contrôle + erreur ou aide, reliés pour les lecteurs d'écran.
 * children : fonction qui reçoit les props à passer au contrôle.
 */
export default function Field({ id, label, errors, hint, children }) {
  const message = errors?.[0] ?? hint
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children({
        id,
        "aria-invalid": errors ? true : undefined,
        "aria-describedby": message ? `${id}-message` : undefined,
      })}
      {message && (
        <p id={`${id}-message`} className={errors ? "text-sm text-destructive" : "text-sm text-muted-foreground"}>
          {message}
        </p>
      )}
    </div>
  )
}
