// Basé sur "login-form-with-gradient" d'Aceternity Pro, avec une photo à la place du dégradé.
import { Link } from "@/components/link"
import Logo from "@/components/logo"

const AUTH_PHOTO =
  "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1400&q=80&auto=format&fit=crop"

export default function AuthLayout({ title, description, children }) {
  return (
    <div className="mx-auto min-h-dvh max-w-7xl px-4 py-10 md:px-8 md:py-16">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:gap-24">
        <div className="flex flex-col justify-center">
          <Link to="/" aria-label="Mijote, accueil" className="w-fit rounded-lg">
            <Logo size={26} />
          </Link>
          <h1 className="mt-8 text-left text-3xl font-medium tracking-tight md:text-4xl lg:text-5xl">{title}</h1>
          <p className="mt-4 max-w-xl text-left text-sm font-medium tracking-tight text-pretty text-muted-foreground lg:text-base">
            {description}
          </p>
          <div className="mt-8 flex flex-col gap-6">{children}</div>
        </div>
        <AuthIllustration />
      </div>
    </div>
  )
}

function AuthIllustration() {
  return (
    <div className="relative flex min-h-80 flex-col items-start justify-end overflow-hidden rounded-2xl bg-foreground p-4 md:min-h-[38rem] md:p-8">
      <img src={AUTH_PHOTO} alt="" loading="eager" decoding="async" className="absolute inset-0 size-full object-cover" />
      {/* Assombrit le bas pour garder le texte blanc lisible sur n'importe quelle photo */}
      <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-black/75 via-black/20 to-transparent" />
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] outline -outline-offset-1 outline-black/10" />

      <div className="relative z-10 mb-2 flex flex-wrap items-center gap-2">
        <p className="rounded-full bg-black/50 px-2.5 py-1 text-xs text-white backdrop-blur-sm">Recettes privées</p>
        <p className="rounded-full bg-black/50 px-2.5 py-1 text-xs text-white backdrop-blur-sm">Listes de courses</p>
      </div>
      <div className="relative z-10 max-w-sm rounded-xl bg-black/50 p-4 backdrop-blur-sm">
        <p className="text-white text-pretty">
          Ajoute une recette à ta liste de courses. Si un ingrédient y est déjà, sa quantité augmente.
        </p>
      </div>
    </div>
  )
}
