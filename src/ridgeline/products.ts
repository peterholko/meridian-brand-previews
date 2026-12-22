export const products = [
  {
    sku: 'shell',
    name: 'Alder Shell Jacket',
    category: 'Jackets',
    color: 'Burnt ochre',
    price: 349,
    copy: 'A three-layer waterproof shell with a helmet-compatible hood, adjustable cuffs and a high collar. Underarm vents let heat escape on the climb.',
  },
  {
    sku: 'pack',
    name: 'Trek 32L Pack',
    category: 'Packs',
    color: 'Deep forest',
    price: 185,
    copy: 'A close-fitting day pack with a ventilated back, stretch side pockets and space for a long day above the tree line.',
  },
  {
    sku: 'boots',
    name: 'Varde Trek Boot',
    category: 'Footwear',
    color: 'Stone / Charcoal',
    price: 229,
    copy: 'A grippy outsole, protective toe cap and cushioned heel for long miles on loose ground.',
  },
  {
    sku: 'fleece',
    name: 'Nord Pile Fleece',
    category: 'Fleece',
    color: 'Oat / Pine',
    price: 149,
    copy: 'High-pile warmth in a relaxed cut with a woven chest pocket. Wear it over a base layer or under your favourite shell.',
  },
  {
    sku: 'cap',
    name: 'Fjell Trail Cap',
    category: 'Accessories',
    color: 'Spruce',
    price: 45,
    copy: 'A light, low-profile cap with an adjustable webbing strap and soft brim that stows in a pocket.',
  },
  {
    sku: 'bottle',
    name: 'Glacier Flask 750',
    category: 'Accessories',
    color: 'Graphite',
    price: 49,
    copy: 'Double-wall stainless steel with a loop cap for cold mornings and long walks.',
  },
  {
    sku: 'puffer',
    name: 'Drift Down Jacket',
    category: 'Jackets',
    color: 'Midnight',
    price: 285,
    copy: 'Lightweight down insulation with a wind-resistant face and elastic cuffs. Packs down into its own hand pocket.',
  },
  {
    sku: 'pants',
    name: 'Traverse Trousers',
    category: 'Trousers',
    color: 'Lichen',
    price: 155,
    copy: 'Articulated knees, stretch panels and zippered map pockets for big steps and changing terrain.',
  },
]
export const product = (key: string) => products.find((p) => p.sku === key)!
export const sizes = (sku: string) =>
  sku === 'boots'
    ? ['7', '8', '9', '10', '11', '12']
    : ['pack', 'cap', 'bottle'].includes(sku)
      ? ['One size']
      : ['XS', 'S', 'M', 'L', 'XL', 'XXL']
