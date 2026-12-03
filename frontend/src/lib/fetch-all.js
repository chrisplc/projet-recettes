// recupere toutes les pages de l'api (50 par 50)
export async function fetchAll(request, endpoint, params = {}) {
  const items = []
  for (let page = 1; ; page++) {
    const query = new URLSearchParams({ ...params, page: String(page), itemsPerPage: "50" })
    const { status, data } = await request(`${endpoint}?${query}`)
    if (status !== 200) return items
    items.push(...data.items)
    if (items.length >= data.total || data.items.length === 0) return items
  }
}
