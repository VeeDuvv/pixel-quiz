import { CRITTERS, RARITY_ORDER } from '../data/critters'
import { useInventoryStore } from '../store/inventoryStore'
import type { CritterId } from '../types'
import { PixelCritter } from './PixelCritter'
import { RarityBadge } from './RarityBadge'

interface Props {
  selected: CritterId
  onSelect: (id: CritterId) => void
  onlyOwned?: boolean
  title?: string
}

export function CharacterPicker({
  selected,
  onSelect,
  onlyOwned = true,
  title = 'Choose your character',
}: Props) {
  const ownsCritter = useInventoryStore((s) => s.ownsCritter)
  const getCount = useInventoryStore((s) => s.getCount)

  const list = CRITTERS.filter((c) => (onlyOwned ? ownsCritter(c.id) : true)).sort(
    (a, b) => RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity),
  )

  return (
    <fieldset className="critter-picker character-picker">
      <legend>{title}</legend>
      <p className="hint">Pick who you want to be before the game starts.</p>
      <div className="critter-row">
        {list.map((c) => {
          const count = getCount(c.id)
          return (
            <button
              key={c.id}
              type="button"
              className={`critter-choice rarity-border-${c.rarity} ${selected === c.id ? 'is-active' : ''}`}
              onClick={() => onSelect(c.id)}
              aria-label={c.label}
            >
              <PixelCritter id={c.id} size={64} bounce={selected === c.id} />
              <span>{c.label}</span>
              <RarityBadge rarity={c.rarity} />
              <em className="critter-meta">
                {c.kind} · x{count}
              </em>
            </button>
          )
        })}
      </div>
      {list.length === 0 ? (
        <p className="error">You need a character first — open a themed crate in the shop.</p>
      ) : null}
    </fieldset>
  )
}
