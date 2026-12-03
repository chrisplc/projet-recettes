import { Globe, Lock } from "@/components/icons"
import { cn } from "@/lib/utils"

// badge public / privé
export default function VisibilityBadge({ visibility, className }) {
  const isPublic = visibility === "PUBLIC"
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2.5 text-xs font-medium",
        isPublic ? "bg-brand-soft text-brand-ink" : "bg-muted text-muted-foreground",
        className,
      )}
    >
      {isPublic ? <Globe size={12} /> : <Lock size={12} />}
      {isPublic ? "Publique" : "Privée"}
    </span>
  )
}
