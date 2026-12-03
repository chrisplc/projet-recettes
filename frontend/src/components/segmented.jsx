import { cn } from "@/lib/utils"

// boutons pour choisir une option (comme des onglets)
export default function Segmented({ label, value, onChange, options }) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-full bg-muted p-1">
      {options.map(({ value: optionValue, label: optionLabel, icon: Icon, iconOnly }) => {
        const active = optionValue === value
        return (
          <button
            key={optionValue}
            type="button"
            aria-pressed={active}
            aria-label={iconOnly ? optionLabel : undefined}
            title={iconOnly ? optionLabel : undefined}
            onClick={() => onChange(optionValue)}
            className={cn(
              "flex h-7 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-muted-foreground hover:text-foreground",
              iconOnly && "w-8 justify-center px-0",
              active && "bg-card text-foreground shadow-card",
            )}
          >
            {Icon && <Icon size={16} />}
            {!iconOnly && optionLabel}
          </button>
        )
      })}
    </div>
  )
}
