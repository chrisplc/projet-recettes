import { cn } from "@/lib/utils"

// logo mijote : une toque de chef qui fait un "m"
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

// le symbole tout seul (size en px ou en css)
export function LogoMark({ size = 28, className }) {
  return <Toque width={size} height={size} className={cn("shrink-0 text-brand", className)} />
}

// icone + nom "Mijote"
export default function Logo({ size = 28, className }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark size={size} />
      <span className="font-heading text-xl font-medium tracking-tight">Mijote</span>
    </span>
  )
}
