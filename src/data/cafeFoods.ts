export type CafeFoodId =
  | 'pizza'
  | 'burger'
  | 'taco'
  | 'sushi'
  | 'donut'
  | 'ramen'
  | 'cookie'
  | 'apple'
  | 'smoothie'
  | 'fries'

export interface CafeFood {
  id: CafeFoodId
  label: string
  icon: string
}

export const CAFE_FOODS: CafeFood[] = [
  { id: 'pizza', label: 'Pizza', icon: '🍕' },
  { id: 'burger', label: 'Burger', icon: '🍔' },
  { id: 'taco', label: 'Taco', icon: '🌮' },
  { id: 'sushi', label: 'Sushi', icon: '🍣' },
  { id: 'donut', label: 'Donut', icon: '🍩' },
  { id: 'ramen', label: 'Ramen', icon: '🍜' },
  { id: 'cookie', label: 'Cookie', icon: '🍪' },
  { id: 'apple', label: 'Apple', icon: '🍎' },
  { id: 'smoothie', label: 'Smoothie', icon: '🥤' },
  { id: 'fries', label: 'Fries', icon: '🍟' },
]

export function cafeFoodById(id: string): CafeFood | undefined {
  return CAFE_FOODS.find((f) => f.id === id)
}

function hashSeed(seed: string): number {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  return h
}

/** Stable tray of foods for a customer order (includes the wanted dish). */
export function cafeFoodChoices(want: CafeFoodId, seed: string, count = 4): CafeFood[] {
  const others = CAFE_FOODS.filter((f) => f.id !== want)
  const ranked = [...others].sort(
    (a, b) => hashSeed(`${seed}:${a.id}`) - hashSeed(`${seed}:${b.id}`),
  )
  const picks = ranked.slice(0, Math.max(1, count - 1))
  const wanted = cafeFoodById(want) ?? CAFE_FOODS[0]!
  const tray = [wanted, ...picks]
  const slot = hashSeed(seed) % tray.length
  const ordered = [...tray]
  const [first] = ordered.splice(0, 1)
  ordered.splice(slot, 0, first!)
  return ordered
}

export function randomCafeFoodId(): CafeFoodId {
  return CAFE_FOODS[Math.floor(Math.random() * CAFE_FOODS.length)]!.id
}
