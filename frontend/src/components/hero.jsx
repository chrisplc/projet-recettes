import { motion, useReducedMotion } from "motion/react"
import { ArrowRight, CheckIcon, ListTodo, Lock } from "@/components/icons"
import { Link } from "@/components/link"
import { LogoMark } from "@/components/logo"
import { Button } from "@/components/ui/button"

const FRAME_PHOTO = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=2000&q=80&auto=format&fit=crop"

const BENEFITS = [
  { icon: Lock, label: "Privé par défaut" },
  { icon: CheckIcon, label: "Quantités additionnées" },
  { icon: ListTodo, label: "Liste à cocher" },
]

// animation d'apparition, décalée selon l'index
const reveal = (index, reduce) => ({
  initial: reduce ? false : { opacity: 0, y: 12, filter: "blur(3px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.08 * index },
})

export default function Hero({ user, primary, preview }) {
  const reduce = useReducedMotion()

  return (
    <section className="page-container pt-16 pb-24 md:pt-24">
      <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
        <motion.a
          href="#fonctionnalites"
          {...reveal(0, reduce)}
          className="group inline-flex h-10 items-center gap-3 rounded-full border bg-card p-1 pe-4 text-sm font-medium shadow-card hover:shadow-card-hover"
        >
          <span className="flex size-8 items-center justify-center rounded-full bg-brand">
            <LogoMark size={16} className="text-white" />
          </span>
          <span className="tracking-tight">
            <span className="sm:hidden">Quantités additionnées</span>
            <span className="max-sm:hidden">Les quantités en double s'additionnent</span>
          </span>
          <ArrowRight size={14} className="text-muted-foreground group-hover:text-brand" />
        </motion.a>

        <motion.h1
          {...reveal(1, reduce)}
          className="mt-8 text-4xl leading-[1.05] font-medium tracking-tighter md:text-6xl lg:text-7xl"
        >
          Tes <span className="text-brand">recettes</span>{" "}
          <LogoMark size="0.8em" className="inline-block -mt-[0.1em] rotate-[-8deg] align-middle" /> préférées
          <br />
          font ta <span className="text-brand">liste de courses</span>.
        </motion.h1>

        <motion.p {...reveal(2, reduce)} className="mt-6 max-w-xl text-lg tracking-tight text-pretty text-muted-foreground md:text-xl">
          Range tes <span className="font-medium text-foreground">recettes</span>, publie celles que tu veux partager et envoie leurs
          ingrédients dans une <span className="font-medium text-foreground">liste de courses</span>.
        </motion.p>

        <motion.ul {...reveal(3, reduce)} className="mt-8 flex flex-wrap justify-center gap-2">
          {BENEFITS.map(({ icon: Icon, label }) => (
            <li key={label} className="inline-flex h-9 items-center gap-2 rounded-full border bg-card ps-1.5 pe-3.5 text-sm font-medium shadow-card">
              <span className="flex size-6 items-center justify-center rounded-full bg-brand text-white">
                <Icon size={13} />
              </span>
              {label}
            </li>
          ))}
        </motion.ul>

        <motion.div {...reveal(4, reduce)} className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
          <Button asChild size="lg" className="h-12 px-6 text-base">
            <Link to={primary.to}>
              {primary.label} <ArrowRight size={16} />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-12 bg-card px-6 text-base">
            {user ? <Link to="/listes">Mes listes de courses</Link> : <a href="#etapes">Voir comment ça marche</a>}
          </Button>
        </motion.div>
      </div>

      <motion.div {...reveal(5, reduce)} className="mt-14 md:mt-20">
        <div className="relative overflow-hidden rounded-3xl p-2 shadow-pop sm:p-3 md:p-4">
          <img src={FRAME_PHOTO} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] outline -outline-offset-1 outline-black/10" />
          <div className="relative rounded-2xl shadow-pop ring-1 ring-black/5">
            <div className="rounded-2xl bg-muted p-4 sm:p-8">{preview}</div>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
