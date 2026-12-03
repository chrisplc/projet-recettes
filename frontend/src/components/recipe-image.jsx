import { useState } from "react"
import { LogoMark } from "@/components/logo"
import { cn } from "@/lib/utils"

/** Photo de recette avec un ratio fixe (pas de décalage de mise en page) et une image par défaut si elle manque ou ne charge pas. */
export default function RecipeImage({ src, alt = "", className, eager = false }) {
  const [failed, setFailed] = useState(false)
  const showImage = src && !failed

  return (
    <div className={cn("relative overflow-hidden bg-brand-soft", className)}>
      {showImage ? (
        <>
          <img
            src={src}
            alt={alt}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            onError={() => setFailed(true)}
            className="absolute inset-0 size-full object-cover"
          />
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] outline -outline-offset-1 outline-black/10" />
        </>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center opacity-40">
          <LogoMark size={32} />
        </div>
      )}
    </div>
  )
}
