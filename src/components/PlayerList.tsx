import type { PublicPlayer } from '../lib/convexApi'
import { Badge } from './Badge'

interface PlayerListProps {
  players: PublicPlayer[]
}

export function PlayerList({ players }: PlayerListProps) {
  return (
    <ul className="space-y-3">
      {players.map((player, index) => (
        <li
          key={player.id}
          className="flex items-center justify-between gap-3 border-2 border-ink bg-white px-4 py-3 shadow-brut-sm"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center border-2 border-ink bg-cream font-mono text-xs font-extrabold">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="truncate text-base font-extrabold uppercase tracking-tight text-ink">
              {player.name}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {player.isHost && <Badge variant="burgundy">Host</Badge>}
            {player.isMe && <Badge variant="cream">Kamu</Badge>}
          </div>
        </li>
      ))}
    </ul>
  )
}
