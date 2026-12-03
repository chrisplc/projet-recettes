import { useState } from "react"
import AuthLayout from "@/components/auth-layout"
import Field from "@/components/field"
import { Link } from "@/components/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { api } from "@/lib/api"

export default function Register({ onRegistered }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState({})
  const [pending, setPending] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setPending(true)
    setErrors({})

    try {
      const { status, data } = await api("/users", {
        method: "POST",
        body: { email, password },
      })
      if (status === 201) return onRegistered(data)
      if (status === 409 || status === 422) return setErrors(data)
      setErrors({ form: ["Une erreur est survenue, réessaie."] })
    } catch {
      setErrors({ form: ["Serveur injoignable."] })
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthLayout title="Créer ton compte" description="Gratuit. Tes recettes restent privées tant que tu ne les partages pas.">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Field id="email" label="Email" errors={errors.email}>
          {(props) => (
            <Input {...props} type="email" autoComplete="email" className="h-11 border-none bg-card shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.1),0px_1px_0px_0px_rgba(25,28,33,0.02),0px_0px_0px_1px_rgba(25,28,33,0.08)]" value={email} onChange={(event) => setEmail(event.target.value)} />
          )}
        </Field>
        <Field id="password" label="Mot de passe" errors={errors.password} hint="8 caractères minimum">
          {(props) => (
            <Input {...props} type="password" autoComplete="new-password" className="h-11 border-none bg-card shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.1),0px_1px_0px_0px_rgba(25,28,33,0.02),0px_0px_0px_1px_rgba(25,28,33,0.08)]" value={password} onChange={(event) => setPassword(event.target.value)} />
          )}
        </Field>
        {errors.form && <p role="alert" className="rounded-xl bg-destructive/5 px-3 py-2 text-sm text-destructive">{errors.form[0]}</p>}
        <Button type="submit" size="lg" className="h-11 text-base" disabled={pending}>
          {pending ? "Création…" : "Créer mon compte"}
        </Button>
      </form>
      <p className="text-sm text-muted-foreground">
        Déjà un compte ?{" "}
        <Link to="/connexion" className="font-medium text-brand-ink underline-offset-4 hover:underline">
          Se connecter
        </Link>
      </p>
    </AuthLayout>
  )
}
