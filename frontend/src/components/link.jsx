import { navigate } from "@/lib/router"

/** <a> qui change de page sans recharger. Cmd/Ctrl-clic ouvre toujours un nouvel onglet. */
export function Link({ to, onClick, ...props }) {
  return (
    <a
      href={to}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        navigate(to)
      }}
      {...props}
    />
  )
}
