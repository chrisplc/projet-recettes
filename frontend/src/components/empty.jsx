import RecipeImage from "@/components/recipe-image"
import { EMPTY_IMAGES } from "@/lib/empty-images"
import { cn } from "@/lib/utils"

const FAN = [
  "-rotate-8 translate-y-2 -mr-4",
  "z-10 size-28 -translate-y-1",
  "rotate-8 translate-y-2 -ml-4",
]

export default function Empty({ images = EMPTY_IMAGES.missing, title, text, action, className }) {
  return (
    <div className={cn("relative flex flex-col items-center overflow-hidden rounded-2xl border border-dashed bg-card px-6 py-14 text-center", className)}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-radial-[ellipse_at_top] from-brand-soft to-transparent to-70%" />

      <div aria-hidden="true" className="relative flex items-end justify-center">
        {images.slice(0, 3).map((src, index) => (
          <RecipeImage key={src} src={src} className={cn("size-24 shrink-0 rounded-2xl shadow-card ring-4 ring-card", FAN[index])} />
        ))}
      </div>

      <h2 className="relative mt-8 font-heading text-xl font-medium tracking-tight">{title}</h2>
      {text && <p className="relative mt-2 max-w-sm text-sm text-pretty text-muted-foreground">{text}</p>}
      {action && <div className="relative mt-6">{action}</div>}
    </div>
  )
}
