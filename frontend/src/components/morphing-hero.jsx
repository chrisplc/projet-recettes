import { useEffect, useRef, useState } from "react"
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react"
import { Link } from "@/components/link"
import Logo from "@/components/logo"
import { Button } from "@/components/ui/button"

const PILL_AFTER_PX = 24
const PILL_SPRING = { type: "spring", duration: 1.2, bounce: 0.2 }

const NAV_LINKS = [
  { href: "#fonctionnalites", label: "Fonctionnalités" },
  { href: "#etapes", label: "Comment ça marche" },
  { href: "#recettes", label: "Recettes" },
]


export function MorphingNavbar({ user, primary }) {
  const ref = useRef(null)
  // true quand on a scrollé, la navbar devient une pilule
  const [pill, setPill] = useState(false)
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()

  const update = () => {
    const top = ref.current?.parentElement?.getBoundingClientRect().top ?? 0
    setPill(top < -PILL_AFTER_PX)
  }
  useMotionValueEvent(scrollY, "change", update)
  useEffect(update, [])

  return (
    <header ref={ref} className="pointer-events-none sticky top-0 z-50 px-3 pt-3 sm:px-4">
      <motion.div
        data-pill={pill || undefined}
        initial={false}
        animate={{
          maxWidth: pill ? 860 : 1132,
          backgroundColor: pill ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0)",
          boxShadow: pill
            ? "0 0 0 1px rgba(28,25,23,0.06), 0 12px 40px -16px rgba(28,25,23,0.25)"
            : "0 0 0 1px rgba(28,25,23,0), 0 12px 40px -16px rgba(28,25,23,0)",
        }}
        transition={reduce ? { duration: 0 } : { maxWidth: PILL_SPRING, default: { duration: 0.7, ease: "easeOut" } }}
        className="group pointer-events-auto mx-auto flex h-16 items-center gap-4 rounded-full ps-3.5 pe-2.5 data-pill:backdrop-blur-xl data-pill:backdrop-saturate-150"
      >
        <Link to="/" aria-label="Mijote, accueil" className="flex shrink-0 items-center rounded-full">
          <Logo size={26} />
        </Link>

        <nav aria-label="Sections" className="flex flex-1 items-center gap-1 max-md:hidden">
          {NAV_LINKS.map(({ href, label }) => (
            <a key={href} href={href} className="rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground hover:bg-black/5 hover:text-foreground">
              {label}
            </a>
          ))}
        </nav>
        <span className="flex-1 md:hidden" />

        {!user && (
          <Button asChild variant="ghost" className="max-sm:hidden">
            <Link to="/connexion">Se connecter</Link>
          </Button>
        )}
        <Button asChild size="lg" className="h-11 px-5">
          <Link to={primary.to}>{user ? "Ouvrir l'app" : "Commencer"}</Link>
        </Button>
      </motion.div>
    </header>
  )
}
