import { useState } from "react"
import AuthLayout from "@/components/auth-layout"
import Field from "@/components/field"
import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/lib/auth"

export default function Login({ notice }) {
  const { login } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setPending(true)
    setError("")
    try {
      const status = await login(email, password)
      if (status === 401) setError("Email ou mot de passe incorrect.")
      else if (status === 429) setError("Trop de tentatives. Réessaie dans 15 minutes.")
      else if (status !== 200) setError("Erreur du serveur, vérifie que le back tourne avec un JWT_SECRET.")
    } catch {
      setError("Serveur injoignable.")
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthLayout title="Content de te revoir" description={notice || "Connecte-toi pour retrouver tes recettes et tes listes."}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field id="login-email" label="Email">
          {(props) => (
            <Input {...props} type="email" autoComplete="email" required className="h-11 border-none bg-card shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.1),0px_1px_0px_0px_rgba(25,28,33,0.02),0px_0px_0px_1px_rgba(25,28,33,0.08)]" value={email} onChange={(event) => setEmail(event.target.value)} />
          )}
        </Field>
        <Field id="login-password" label="Mot de passe">
          {(props) => (
            <Input {...props} type="password" autoComplete="current-password" required className="h-11 border-none bg-card shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.1),0px_1px_0px_0px_rgba(25,28,33,0.02),0px_0px_0px_1px_rgba(25,28,33,0.08)]" value={password} onChange={(event) => setPassword(event.target.value)} />
          )}
        </Field>
        {error && <p role="alert" className="rounded-xl bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}
        <Button type="submit" size="lg" className="h-11 text-base" disabled={pending}>
          {pending ? "Connexion…" : "Se connecter"}
        </Button>
      </form>
      <p className="text-sm text-muted-foreground">
        Pas encore de compte ?{" "}
        <Link to="/inscription" className="font-medium text-brand-ink underline-offset-4 hover:underline">
          Créer un compte
        </Link>
      </p>
    </AuthLayout>
  )
}
