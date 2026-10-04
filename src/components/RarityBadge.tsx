import { RARITY_LABEL } from '../data/critters'
import type { CritterRarity } from '../types'

export function RarityBadge({ rarity }: { rarity: CritterRarity }) {
  return <span className={`rarity-badge rarity-${rarity}`}>{RARITY_LABEL[rarity]}</span>
}
