import { useEffect, useState } from "react"
import { motion, useReducedMotion } from "motion/react"
import { ArrowRight, Book, CheckIcon, Globe, Heart, Leaf, ListTodo, Lock, Magnifier, Pen, Plus, ShoppingBag, Sparkle } from "@/components/icons"
import { Link } from "@/components/link"
import Logo, { LogoMark } from "@/components/logo"
import RecipeImage from "@/components/recipe-image"
import { Button } from "@/components/ui/button"
import { FocusCards } from "@/components/ui/focus-cards"
import Hero from "@/components/hero"
import { MorphingNavbar } from "@/components/morphing-hero"
import { api } from "@/lib/api"
import { useAuth } from "@/lib/auth"
import { cn } from "@/lib/utils"

// url d'une photo unsplash
const photo = (id, w = 400) => `https://images.unsplash.com/${id}?w=${w}&q=80&auto=format&fit=crop`

const PREVIEW_ROWS = [
  { title: "Mafé", author: "camille", public: true, img: photo("photo-1720949579179-b4d04403f548", 120) },
  { title: "Tajine aux pruneaux", author: "toi", public: false, img: photo("photo-1643019237176-8ae0859f1123", 120) },
  { title: "Loubia", author: "hugo", public: true, img: photo("photo-1715216795372-96f10d70f87d", 120) },
  { title: "Bissap", author: "toi", public: false, img: photo("photo-1563636680-28d36aeb83a4", 120) },
]

const STEPS = [
  { icon: Pen, title: "Écris ta recette", text: "Un titre, une photo, les ingrédients avec leurs quantités et les étapes." },
  { icon: ListTodo, title: "Envoie-la dans une liste", text: "Le bouton « Ajouter à ma liste » envoie tous ses ingrédients dans la liste de ton choix." },
  { icon: ShoppingBag, title: "Coche au magasin", text: "Ce qui est dans le panier passe en barré, le reste remonte en haut." },
]

const MERGE_RECIPES = [
  { title: "Loubia", qty: "1 oignon", img: photo("photo-1715216795372-96f10d70f87d", 120) },
  { title: "Mafé", qty: "2 oignons", img: photo("photo-1720949579179-b4d04403f548", 120) },
]

const SEARCH_PHOTOS = [
  photo("photo-1720949579179-b4d04403f548", 240),
  photo("photo-1715216795372-96f10d70f87d", 240),
  photo("photo-1602873520153-ec56ca3c205b", 240),
  photo("photo-1552298013-de2af4b94854", 240),
]

const CTA_PHOTOS = [
  photo("photo-1715216795372-96f10d70f87d", 400),
  photo("photo-1643019237176-8ae0859f1123", 400),
  photo("photo-1720949579179-b4d04403f548", 400),
]
const CTA_FAN = ["-rotate-8 translate-y-4 -mr-10", "z-10 size-48 -translate-y-2", "rotate-8 translate-y-4 -ml-10"]

// page d'accueil
export default function Landing() {
  const { user } = useAuth()
  // recettes publiques affichées sur la page
  const [recipes, setRecipes] = useState([])

  useEffect(() => {
    api("/public/recipes")
      .then(({ status, data }) => status === 200 && setRecipes(data))
      .catch(() => setRecipes([]))
  }, [])

  const primary = user ? { to: "/recettes", label: "Ouvrir mes recettes" } : { to: "/inscription", label: "Créer un compte" }

  return (
    <div className="flex min-h-dvh flex-col">
      <MorphingNavbar user={user} primary={primary} />

      <main className="flex flex-col">
        <Hero user={user} primary={primary} preview={<AppPreview />} />

        <section id="fonctionnalites" aria-labelledby="features-title" className="scroll-mt-20 py-24 md:py-32">
          <div className="page-container flex flex-col gap-14">
            <SectionHeader
              id="features-title"
              icon={Sparkle}
              eyebrow="Fonctionnalités"
              title={<>Tes <Accent>recettes</Accent> et tes <Accent>courses</Accent> au même endroit</>}
            />
            <div className="grid gap-4 md:grid-cols-6">
              <BentoCard className="md:col-span-4" title="Les quantités s'additionnent" text="Deux recettes demandent des œufs ? Ta liste affiche 5 œufs, pas deux lignes.">
                <MergeVisual />
              </BentoCard>
              <BentoCard className="md:col-span-2" title="Privé par défaut" text="Une recette reste à toi tant que tu ne la publies pas.">
                <PrivacyVisual />
              </BentoCard>
              <BentoCard className="md:col-span-2" title="Un catalogue partagé" text="Chacun ajoute l'ingrédient qui manque, les admins gardent le catalogue propre.">
                <CatalogVisual />
              </BentoCard>
              <BentoCard className="md:col-span-4" title="Retrouve n'importe quelle recette" text="Recherche, tri et pages sur chaque liste, en tableau ou en grille de photos.">
                <SearchVisual />
              </BentoCard>
            </div>
          </div>
        </section>

        <section id="etapes" aria-labelledby="steps-title" className="scroll-mt-20 py-24 md:py-32">
          <div className="page-container flex flex-col gap-14">
            <SectionHeader
              id="steps-title"
              icon={ListTodo}
              eyebrow="Comment ça marche"
              title={<>De la <Accent>recette</Accent> au <Accent>caddie</Accent></>}
            />
            <ol className="grid gap-4 md:grid-cols-3">
              {STEPS.map(({ icon: Icon, title, text }, index) => (
                <li key={title} className="flex flex-col rounded-[28px] bg-card p-6 shadow-card">
                  <div className="flex items-center justify-between">
                    <span className="flex size-10 items-center justify-center rounded-full bg-brand text-white">
                      <Icon size={18} />
                    </span>
                    <span className="text-sm font-medium text-muted-foreground tabular-nums">Étape {index + 1} sur 3</span>
                  </div>
                  <h3 className="mt-10 text-xl font-medium tracking-tight">{title}</h3>
                  <p className="mt-2 text-pretty text-muted-foreground">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {recipes.length > 0 && (
          <section id="recettes" aria-labelledby="recipes-title" className="scroll-mt-20 py-24 md:py-32">
            <div className="page-container flex flex-col gap-14">
              <SectionHeader
                id="recipes-title"
                icon={Heart}
                eyebrow="Communauté"
                title={<>Les dernières <Accent>recettes</Accent> publiques</>}
              />
              <FocusCards
                cards={recipes.map((recipe) => ({
                  href: `/recettes/${recipe.id}`,
                  src: recipe.imageUrl,
                  title: recipe.title,
                  subtitle: `par ${recipe.author}`,
                }))}
              />
            </div>
          </section>
        )}

        <section className="page-container pt-8 pb-24 md:pb-32">
          <div className="relative grid overflow-hidden rounded-[32px] bg-brand text-white md:grid-cols-[1.3fr_1fr]">
            <LogoMark size={360} className="pointer-events-none absolute -bottom-24 -left-20 text-white opacity-10" />
            <div className="relative flex flex-col items-start gap-6 p-8 sm:p-14">
              <h2 className="text-4xl font-medium tracking-tighter text-balance md:text-5xl">
                {user ? "Ajoute ta prochaine recette." : "Crée ton compte et ajoute ta première recette."}
              </h2>
              <p className="text-lg tracking-tight">C'est gratuit. Tes recettes restent privées tant que tu ne les publies pas.</p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="h-12 bg-white px-6 text-base text-brand-ink hover:bg-white/90">
                  <Link to={primary.to}>
                    {primary.label} <ArrowRight size={16} />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-12 border-white/40 bg-transparent px-6 text-base text-white hover:bg-white/10 hover:text-white">
                  <a href="#fonctionnalites">Voir les fonctionnalités</a>
                </Button>
              </div>
            </div>
            <div aria-hidden="true" className="relative hidden items-center justify-center p-10 md:flex">
              {CTA_PHOTOS.map((src, index) => (
                <RecipeImage key={src} src={src} className={cn("size-40 shrink-0 rounded-3xl shadow-pop ring-4 ring-white/25", CTA_FAN[index])} />
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t bg-card">
        <div className="page-container grid gap-10 py-14 md:grid-cols-[2fr_1fr_1fr]">
          <div className="flex flex-col gap-3">
            <Logo size={26} />
            <p className="max-w-xs text-sm text-pretty text-muted-foreground">Range tes recettes et transforme-les en liste de courses.</p>
          </div>
          <FooterColumn
            title="Produit"
            links={[
              { href: "#fonctionnalites", label: "Fonctionnalités" },
              { href: "#etapes", label: "Comment ça marche" },
              ...(recipes.length > 0 ? [{ href: "#recettes", label: "Recettes publiques" }] : []),
            ]}
          />
          <FooterColumn
            title="Compte"
            links={
              user
                ? [{ to: "/recettes", label: "Mes recettes" }, { to: "/listes", label: "Mes listes de courses" }]
                : [{ to: "/connexion", label: "Se connecter" }, { to: "/inscription", label: "Créer un compte" }]
            }
          />
        </div>
      </footer>
    </div>
  )
}

const Accent = ({ children }) => <span className="text-brand">{children}</span>

function SectionHeader({ id, icon: Icon, eyebrow, title, text }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
      <span className="inline-flex h-8 items-center gap-2 rounded-full border bg-card ps-1 pe-3 text-sm font-medium shadow-card">
        <span className="flex size-6 items-center justify-center rounded-full bg-brand text-white">
          <Icon size={13} />
        </span>
        {eyebrow}
      </span>
      <h2 id={id} className="text-4xl font-medium tracking-tighter text-balance md:text-5xl">{title}</h2>
      {text && <p className="max-w-lg text-lg tracking-tight text-pretty text-muted-foreground">{text}</p>}
    </div>
  )
}

function BentoCard({ title, text, className, children }) {
  return (
    <article className={cn("flex flex-col rounded-[28px] bg-card p-2 shadow-card", className)}>
      <div
        aria-hidden="true"
        className="flex min-h-56 items-center justify-center overflow-hidden rounded-[20px] bg-background bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] [background-size:16px_16px] px-6 py-8"
      >
        {children}
      </div>
      <div className="flex flex-col gap-1.5 px-4 pt-5 pb-4">
        <h3 className="text-lg font-medium tracking-tight">{title}</h3>
        <p className="text-sm text-pretty text-muted-foreground">{text}</p>
      </div>
    </article>
  )
}

function MergeVisual() {
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-3 sm:flex-row">
      <div className="flex w-full flex-col gap-2 sm:w-auto">
        {MERGE_RECIPES.map((recipe) => (
          <div key={recipe.title} className="flex items-center gap-3 rounded-2xl bg-card p-1.5 pe-4 shadow-card">
            <RecipeImage src={recipe.img} className="size-10 shrink-0 rounded-[calc(var(--radius)*1.8_-_6px)]" />
            <div className="flex flex-col text-sm">
              <span className="font-medium">{recipe.title}</span>
              <span className="text-xs text-muted-foreground tabular-nums">{recipe.qty}</span>
            </div>
          </div>
        ))}
      </div>
      <ArrowRight size={18} className="shrink-0 text-muted-foreground max-sm:rotate-90" />
      <div className="flex w-full flex-1 flex-col gap-1 rounded-2xl bg-card p-2 shadow-pop">
        <span className="px-2 pt-1 pb-1.5 text-xs font-medium text-muted-foreground">Courses de la semaine</span>
        <div className="flex items-center gap-2.5 rounded-[calc(var(--radius)*1.8_-_8px)] bg-brand-soft px-2.5 py-2 text-sm">
          <span className="size-4 rounded-[5px] border border-brand/40 bg-card" />
          <span className="flex-1 font-medium">Oignons</span>
          <span className="font-medium text-brand-ink tabular-nums">3</span>
        </div>
        <div className="flex items-center gap-2.5 px-2.5 py-2 text-sm">
          <span className="size-4 rounded-[5px] border bg-card" />
          <span className="flex-1">Haricots blancs</span>
          <span className="text-muted-foreground tabular-nums">400 g</span>
        </div>
      </div>
    </div>
  )
}

function PrivacyVisual() {
  return (
    <div className="w-full max-w-56 rounded-2xl bg-card p-1.5 shadow-pop">
      <RecipeImage src={photo("photo-1643019237176-8ae0859f1123", 400)} className="h-24 w-full rounded-[calc(var(--radius)*1.8_-_6px)]" />
      <p className="px-1.5 pt-2.5 pb-2 text-sm font-medium">Tajine aux pruneaux</p>
      <div className="grid grid-cols-2 gap-1 rounded-[calc(var(--radius)*1.8_-_6px)] bg-muted p-1 text-xs font-medium">
        <span className="flex items-center justify-center gap-1 rounded-[calc(var(--radius)*1.8_-_10px)] bg-card py-1.5 shadow-card">
          <Lock size={12} /> Privée
        </span>
        <span className="flex items-center justify-center gap-1 py-1.5 text-muted-foreground">
          <Globe size={12} /> Publique
        </span>
      </div>
    </div>
  )
}

function CatalogVisual() {
  return (
    <div className="flex max-w-64 flex-wrap justify-center gap-2">
      {["Pois chiches", "Cumin", "Tomate", "Riz", "Ail", "Harissa", "Gombo", "Lentilles"].map((name) => (
        <span key={name} className="rounded-full bg-card px-3 py-1.5 text-sm shadow-card">{name}</span>
      ))}
      <span className="inline-flex items-center gap-1 rounded-full bg-brand px-3 py-1.5 text-sm font-medium text-white">
        <Plus size={12} /> Ras el hanout
      </span>
    </div>
  )
}

function SearchVisual() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex h-11 items-center gap-2 rounded-full bg-card ps-4 pe-1.5 text-sm shadow-pop">
        <Magnifier size={16} className="text-muted-foreground" />
        mafé
        <span className="ml-auto rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand-ink tabular-nums">1 résultat</span>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {SEARCH_PHOTOS.map((src, index) => (
          <RecipeImage key={src} src={src} className={cn("aspect-square rounded-xl", index > 0 && "opacity-35 grayscale")} />
        ))}
      </div>
    </div>
  )
}

function FooterColumn({ title, links }) {
  const linkClass = "w-fit text-muted-foreground hover:text-foreground"
  return (
    <nav aria-label={title} className="flex flex-col gap-3 text-sm">
      <span className="font-medium">{title}</span>
      {links.map((link) =>
        link.to ? (
          <Link key={link.label} to={link.to} className={linkClass}>{link.label}</Link>
        ) : (
          <a key={link.label} href={link.href} className={linkClass}>{link.label}</a>
        ),
      )}
    </nav>
  )
}

const LIST_PREVIEW = [
  { name: "Oignons", qty: "3 pièces", done: true },
  { name: "Haricots blancs", qty: "400 g", done: true },
  { name: "Pâte d'arachide", qty: "250 g", done: false },
  { name: "Tomates", qty: "4 pièces", done: false },
]

function Floating({ delay, className, children }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", duration: 0.7, bounce: 0.25, delay }}
      className={cn("absolute z-10 hidden md:block", className)}
    >
      {children}
    </motion.div>
  )
}

function AppPreview() {
  return (
    <div aria-hidden="true" className="relative">
      <Floating delay={1.1} className="-top-5 -left-6">
        <div className="flex items-center gap-2 rounded-full bg-foreground py-2 ps-2 pe-4 text-sm font-medium text-white shadow-pop">
          <span className="flex size-6 items-center justify-center rounded-full bg-brand">
            <CheckIcon size={14} />
          </span>
          6 ingrédients ajoutés à « Courses de la semaine »
        </div>
      </Floating>
      <Floating delay={1.3} className="-right-8 -bottom-8 w-64">
        <div className="flex flex-col gap-3 rounded-2xl bg-card p-4 text-left shadow-pop">
          <div className="flex items-center justify-between">
            <span className="font-heading font-medium">Courses de la semaine</span>
            <span className="text-xs text-muted-foreground tabular-nums">2 / 4</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full w-1/2 rounded-full bg-brand" />
          </div>
          <ul className="flex flex-col gap-2 text-sm">
            {LIST_PREVIEW.map((item) => (
              <li key={item.name} className="flex items-center gap-2">
                <span className={cn("flex size-4 items-center justify-center rounded-[4px] border", item.done && "border-brand bg-brand text-white")}>
                  {item.done && <CheckIcon size={10} />}
                </span>
                <span className={cn("flex-1", item.done && "text-muted-foreground line-through")}>{item.name}</span>
                <span className="text-xs text-muted-foreground tabular-nums">{item.qty}</span>
              </li>
            ))}
          </ul>
        </div>
      </Floating>
      <AppWindow />
    </div>
  )
}

function AppWindow() {
  return (
    <div className="overflow-hidden rounded-2xl bg-card text-left shadow-pop">
      <div className="flex h-10 items-center gap-1.5 border-b bg-muted/60 px-4">
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
      </div>
      <div className="grid md:grid-cols-[12rem_1fr]">
        <div className="hidden flex-col gap-1 border-r bg-sidebar p-3 md:flex">
          <span className="mb-3 px-2"><Logo size={20} /></span>
          {[
            [Book, "Recettes", true],
            [ListTodo, "Listes de courses", false],
            [Leaf, "Ingrédients", false],
          ].map(([Icon, label, active]) => (
            <span key={label} className={cn("flex h-8 items-center gap-2 rounded-lg px-2 text-xs font-medium text-muted-foreground", active && "bg-card text-foreground shadow-card")}>
              <Icon size={14} className={active ? "text-brand" : undefined} /> {label}
            </span>
          ))}
        </div>
        <div className="flex flex-col gap-4 p-5">
          <div className="flex items-center justify-between">
            <span className="font-heading text-lg font-medium">Recettes</span>
            <span className="rounded-full bg-brand px-3 py-1 text-xs font-medium text-white">+ Nouvelle recette</span>
          </div>
          <div className="overflow-hidden rounded-xl border">
            {PREVIEW_ROWS.map((row) => (
              <div key={row.title} className="flex items-center gap-3 border-b px-3 py-2.5 text-sm last:border-b-0">
                <RecipeImage src={row.img} className="size-8 shrink-0 rounded-md" />
                <span className="flex-1 truncate font-medium">{row.title}</span>
                <span className="hidden w-20 truncate text-xs text-muted-foreground sm:block">{row.author}</span>
                <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium", row.public ? "bg-brand-soft text-brand-ink" : "bg-muted text-muted-foreground")}>
                  {row.public ? <Globe size={10} /> : <Lock size={10} />}
                  {row.public ? "Publique" : "Privée"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
