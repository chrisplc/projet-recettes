import { LogoMark } from "@/components/logo"
import { cn } from "@/lib/utils"

const BAR_WIDTHS = ["w-px", "w-0.5", "w-[3px]"]
const formatDate = (value) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" }).format(new Date(value))

// la liste de courses affichée comme un ticket de caisse
export default function Receipt({ list, items, isOwner, onToggle }) {
  const done = items.filter((item) => item.checked).length

  return (
    <div className="mx-auto w-full max-w-sm drop-shadow-[0_12px_24px_rgb(28_25_23/0.14)]">
      <div className="bg-card px-6 pt-8 pb-12 font-mono text-[13px] leading-relaxed [mask:conic-gradient(from_-45deg_at_bottom,#0000,#000_1deg_89deg,#0000_90deg)_50%/16px_100%]">
        <header className="flex flex-col items-center gap-1.5 text-center">
          <LogoMark size={32} />
          <p className="mt-1 font-sans text-base font-medium tracking-tight">Mijote</p>
          <p className="uppercase">{list.name}</p>
          <p className="text-xs text-muted-foreground tabular-nums">{formatDate(list.updatedAt ?? list.createdAt)}</p>
        </header>

        <Rule />

        {items.length === 0 ? (
          <p className="text-center text-muted-foreground">AUCUN ARTICLE</p>
        ) : (
          <ul>
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  disabled={!isOwner}
                  aria-pressed={item.checked}
                  onClick={() => onToggle(item)}
                  className="flex w-full items-baseline gap-2 rounded py-1 text-left enabled:hover:bg-muted/60 disabled:cursor-default"
                >
                  <span className={cn("shrink-0", item.checked ? "text-brand-ink" : "text-muted-foreground")}>{item.checked ? "[x]" : "[ ]"}</span>
                  <span className={cn("truncate uppercase", item.checked && "text-muted-foreground line-through")}>{item.Ingredient.name}</span>
                  <span aria-hidden="true" className="min-w-4 flex-1 border-b border-dotted border-muted-foreground/50" />
                  <span className="shrink-0 tabular-nums">
                    {item.quantity} {item.Ingredient.unit}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        <Rule />

        <dl className="flex flex-col gap-0.5 tabular-nums">
          <Line label="ARTICLES" value={items.length} />
          <Line label="DANS LE PANIER" value={done} />
          <Line label="RESTE À PRENDRE" value={items.length - done} strong />
        </dl>

        <Rule />

        <div aria-hidden="true" className="flex h-12 items-stretch justify-center gap-0.5">
          {list.id
            .replace(/-/g, "")
            .split("")
            .map((char, index) => (
              <span key={index} className={cn("bg-foreground", BAR_WIDTHS[parseInt(char, 16) % 3])} />
            ))}
        </div>
        <p className="mt-3 text-center text-xs text-muted-foreground">MERCI ET BONNES COURSES</p>
      </div>
    </div>
  )
}

function Rule() {
  return <div aria-hidden="true" className="my-4 border-t border-dashed border-muted-foreground/40" />
}

function Line({ label, value, strong }) {
  return (
    <div className={cn("flex justify-between", strong && "font-medium")}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}
