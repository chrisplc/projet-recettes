import { cn } from "cn"
import { Checkbox as CheckboxPrimitive } from "radix-ui"
import { MinusIcon } from "@/components/icons"

// checked="indeterminate" affiche un tiret, pour "tout sélectionner" quand une partie des lignes est sélectionnée
function Checkbox({ className, ...props }) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "t-check group/check peer relative flex size-4 shrink-0 items-center justify-center rounded-[5px] border border-input bg-card text-white outline-none",
        "after:absolute after:-inset-x-3 after:-inset-y-2",
        "aria-checked:border-brand aria-checked:bg-brand data-[state=indeterminate]:border-brand data-[state=indeterminate]:bg-brand",
        "focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20",
        className,
      )}
      {...props}
    >
      {/* Toujours rendu pour que le trait puisse se dessiner et s'effacer */}
      <svg viewBox="0 0 10.1668 10.1668" fill="none" aria-hidden="true" className="size-[60%] group-data-[state=indeterminate]/check:hidden">
        <path d="M1 5.52L3.92 9.17L9.17 1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <MinusIcon size={12} className="hidden group-data-[state=indeterminate]/check:block" />
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
