import { cn } from "@/lib/utils"

// Symbole Mijote : une toque de chef dont les trois bouffants dessinent un "m". Dessiné sur une grille de 256.
function Toque(props) {
  return (
    <svg viewBox="44 44 168 168" fill="currentColor" aria-hidden="true" focusable="false" {...props}>
      <circle cx="84" cy="110" r="40" />
      <circle cx="128" cy="92" r="48" />
      <circle cx="172" cy="110" r="40" />
      <rect x="64" y="110" width="128" height="58" />
      <rect x="64" y="180" width="128" height="30" rx="15" />
    </svg>
  )
}

/** Le symbole seul, sans forme de fond, en orange de la marque par défaut. size : nombre en px ou longueur CSS ("0.8em"). */
export function LogoMark({ size = 28, className }) {
  return <Toque width={size} height={size} className={cn("shrink-0 text-brand", className)} />
}

/** Icône + logotype "Mijote" dans la police des titres. */
export default function Logo({ size = 28, className }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark size={size} />
      <span className="font-heading text-xl font-medium tracking-tight">Mijote</span>
    </span>
  )
}
