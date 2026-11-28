import type { PublicPlayer } from '../lib/convexApi'
import { Badge } from './Badge'

interface PlayerListProps {
  players: PublicPlayer[]
}

export function PlayerList({ players }: PlayerListProps) {
  let activeCounter = 0

  return (
    <ul className="space-y-3">
      {players.map((player) => {
        if (player.isPlaying) {
          activeCounter += 1
        }
        const slotLabel = player.isPlaying
          ? String(activeCounter).padStart(2, '0')
          : 'GM'

        return (
          <li
            key={player.id}
            className="flex items-center justify-between gap-3 border-2 border-ink bg-white px-4 py-3 shadow-brut-sm"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center border-2 border-ink font-mono text-xs font-extrabold ${
                  player.isPlaying
                    ? 'bg-cream text-ink'
                    : 'bg-ink text-cream'
                }`}
              >
                {slotLabel}
              </span>
              <span className="truncate text-base font-extrabold uppercase tracking-tight text-ink">
                {player.name}
              </span>
            </div>
            <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
              {!player.isPlaying && <Badge variant="white">Moderator</Badge>}
              {player.isHost && <Badge variant="burgundy">Host</Badge>}
              {player.isMe && <Badge variant="cream">Kamu</Badge>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
