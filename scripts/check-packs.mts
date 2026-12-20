import fs from 'node:fs'
import { CRITTERS } from '../src/data/critters.ts'
import {
  LOOT_PACKS,
  SEASONAL_LOOT_PACKS,
  assertExclusiveLootPools,
} from '../src/data/lootPacks.ts'

const all = [...LOOT_PACKS, ...SEASONAL_LOOT_PACKS]
for (const p of all) {
  console.log(`${p.id}: ${p.pool.length}`)
  if (p.pool.length < 10) throw new Error(`${p.id} has only ${p.pool.length}`)
}
const errs = assertExclusiveLootPools()
if (errs.length) {
  console.error(errs)
  throw new Error('exclusive pool errors')
}
const ids = new Set(CRITTERS.map((c) => c.id))
const missing = all.flatMap((p) => p.pool.map((e) => e.id).filter((id) => !ids.has(id)))
if (missing.length) throw new Error(`missing defs: ${missing.join(',')}`)
const pngMissing = CRITTERS.filter((c) => !fs.existsSync(`public/blooks/${c.id}.png`)).map(
  (c) => c.id,
)
if (pngMissing.length) throw new Error(`missing png: ${pngMissing.join(',')}`)
console.log('ok', all.length, 'packs,', CRITTERS.length, 'critters')
