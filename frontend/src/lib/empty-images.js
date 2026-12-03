const photo = (id) => `https://images.unsplash.com/${id}?w=320&q=80&auto=format&fit=crop`

export const EMPTY_IMAGES = {
  recipes: [
    photo("photo-1473093295043-cdd812d0e601"),
    photo("photo-1567620905732-2d1ec7ab7445"),
    photo("photo-1546069901-ba9599a7e63c"),
  ],
  lists: [
    photo("photo-1488459716781-31db52582fe9"),
    photo("photo-1542838132-92c53300491e"),
    photo("photo-1498837167922-ddd27525d352"),
  ],
  ingredients: [
    photo("photo-1466637574441-749b8f19452f"),
    photo("photo-1512621776951-a57141f2eefd"),
    photo("photo-1488459716781-31db52582fe9"),
  ],
  missing: [
    photo("photo-1414235077428-338989a2e8c0"),
    photo("photo-1504674900247-0877df9cc836"),
    photo("photo-1565299624946-b28f40a0ae38"),
  ],
}
