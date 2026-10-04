import { normalizeModeId } from '../../data/modes'
import type { GameModeId, Player, RoomModeState } from '../../types'
import { ArenaBoard } from './ArenaBoard'
import { CafeBoard } from './CafeBoard'
import { ChestBoard } from './ChestBoard'
import { FactoryBoard } from './FactoryBoard'
import { TowerBoard } from './TowerBoard'

interface Props {
  modeId: GameModeId
  players: Player[]
  selfId: string
  modeState: RoomModeState
}

export function ModeStage({ modeId, players, selfId, modeState }: Props) {
  const mode = normalizeModeId(modeId)

  switch (mode) {
    case 'chest-quest':
      return <ChestBoard players={players} selfId={selfId} />
    case 'cafe-rush':
      return <CafeBoard players={players} selfId={selfId} customers={modeState.customers} />
    case 'gear-factory':
      return <FactoryBoard players={players} selfId={selfId} />
    case 'tower-guard':
      return (
        <TowerBoard
          players={players}
          selfId={selfId}
          enemies={modeState.enemies}
          wave={modeState.wave}
        />
      )
    case 'arena-brawl':
      return <ArenaBoard players={players} selfId={selfId} />
    default:
      return <ChestBoard players={players} selfId={selfId} />
  }
}
