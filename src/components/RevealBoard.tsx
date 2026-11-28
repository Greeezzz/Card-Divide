import { RotateCcw } from 'lucide-react'
import type { RevealBoardData } from '../lib/convexApi'
import { Badge } from './Badge'
import { Button } from './Button'

interface RevealBoardProps {
  data: RevealBoardData | undefined
  isHost: boolean
  onPlayAgain: () => void
  isResetting: boolean
}

export function RevealBoard({
  data,
  isHost,
  onPlayAgain,
  isResetting,
}: RevealBoardProps) {
  if (data === undefined) {
    return (
      <div className="border-2 border-ink bg-white p-8 text-center shadow-brut">
        <p className="font-mono text-sm font-bold uppercase tracking-widest">
          Membuka semua kartu...
        </p>
      </div>
    )
  }

  const crewmates = data.entries
    .filter((entry) => !entry.isImpostor)
    .sort((a, b) => (a.number ?? 0) - (b.number ?? 0))

  const impostors = data.entries.filter((entry) => entry.isImpostor)

  return (
    <div className="space-y-8">
      {data.secretWord && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-[3px] border-ink bg-white px-5 py-4 shadow-brut">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-ink/70">
              KATA RAHASIA RONDE INI
            </p>
            <p className="mt-0.5 font-display text-2xl font-extrabold uppercase tracking-tight text-burgundy">
              {data.secretWord}
            </p>
          </div>
          <Badge variant="cream">CREWMATE ONLY</Badge>
        </div>
      )}

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight">
            URUTAN <span className="text-burgundy">CREWMATE</span>
          </h2>
          <Badge variant="cream">KECIL → BESAR</Badge>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {crewmates.map((entry, idx) => (
            <div
              key={entry.playerId}
              className="flex items-center justify-between gap-4 border-[3px] border-ink bg-cream p-4 shadow-brut"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold uppercase tracking-widest text-burgundy">
                    #{idx + 1}
                  </span>
                  {entry.isMe && <Badge variant="white">Kamu</Badge>}
                </div>
                <p className="mt-1 truncate text-lg font-extrabold uppercase tracking-tight text-ink">
                  {entry.name}
                </p>
              </div>
              <span className="shrink-0 font-mono text-4xl font-extrabold tracking-tighter text-ink">
                {entry.number}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight">
            PARA <span className="text-burgundy">IMPOSTOR</span>
          </h2>
          <Badge variant="burgundy">{impostors.length} KARTU KOSONG</Badge>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {impostors.map((entry) => (
            <div
              key={entry.playerId}
              className="impostor-stripes flex items-center justify-between gap-4 border-[3px] border-ink p-4 shadow-brut"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="burgundy">Impostor</Badge>
                  {entry.isMe && <Badge variant="white">Kamu</Badge>}
                </div>
                <p className="mt-2 truncate text-lg font-extrabold uppercase tracking-tight text-ink">
                  {entry.name}
                </p>
              </div>
              <span className="shrink-0 border-2 border-ink bg-white px-2.5 py-1 font-mono text-sm font-extrabold uppercase text-burgundy">
                KOSONG
              </span>
            </div>
          ))}
        </div>
      </section>

      {isHost ? (
        <Button
          onClick={onPlayAgain}
          disabled={isResetting}
          className="w-full"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={2.5} />
          {isResetting ? 'MENYIAPKAN RONDE BARU...' : 'MAIN LAGI'}
        </Button>
      ) : (
        <div className="border-2 border-ink bg-white px-4 py-3 text-center font-mono text-xs font-bold uppercase tracking-wider">
          Menunggu host memulai ronde berikutnya...
        </div>
      )}
    </div>
  )
}
