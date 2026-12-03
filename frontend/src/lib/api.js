const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api"

// Appelle l'API et renvoie toujours { status, data } pour que les pages puissent réagir selon le code de statut
export async function api(path, { method = "GET", body, token } = {}) {
  const headers = {}
  if (body !== undefined) headers["Content-Type"] = "application/json"
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(API_URL + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  const isJson = response.headers.get("Content-Type")?.includes("application/json")
  const data = isJson ? await response.json() : null
  return { status: response.status, data }
}
