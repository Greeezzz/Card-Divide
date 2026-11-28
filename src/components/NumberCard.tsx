import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import type { MyCard } from '../lib/convexApi'
import { Badge } from './Badge'

interface NumberCardProps {
  card: MyCard | null | undefined
}

export function NumberCard({ card }: NumberCardProps) {
  const [peeking, setPeeking] = useState(false)

  if (card === undefined) {
    return (
      <div className="border-[3px] border-ink bg-white p-8 text-center shadow-brut">
        <p className="font-mono text-sm font-bold uppercase tracking-widest">
          Mengambil kartu...
        </p>
      </div>
    )
  }

  if (card === null) {
    return (
      <div className="border-[3px] border-ink bg-white p-8 text-center shadow-brut">
        <p className="font-mono text-sm font-bold uppercase tracking-widest text-burgundy">
          Kartu tidak ditemukan untuk sesi ini.
        </p>
      </div>
    )
  }

  const revealCard = () => setPeeking(true)
  const hideCard = () => setPeeking(false)

  return (
    <div className="space-y-5">
      <div
        className={`relative flex min-h-[280px] flex-col items-center justify-center border-[3px] border-ink p-8 text-center shadow-brut transition-colors ${
          !peeking
            ? 'bg-ink text-cream'
            : card.isImpostor
              ? 'impostor-stripes text-ink'
              : 'bg-cream text-ink'
        }`}
      >
        {!peeking ? (
          <div className="flex flex-col items-center gap-4">
            <EyeOff className="h-10 w-10 text-cream" strokeWidth={2.5} />
            <p className="font-display text-2xl font-extrabold uppercase tracking-tight">
              KARTU TERTUTUP
            </p>
            <p className="max-w-xs font-mono text-xs uppercase tracking-wider text-cream/80">
              Tahan tombol di bawah untuk mengintip kartumu. Lepas sebelum ada yang melihat!
            </p>
          </div>
        ) : card.isImpostor ? (
          <div className="flex flex-col items-center gap-4">
            <Badge variant="burgundy" tilt="left">
              KAMU IMPOSTOR
            </Badge>
            <p className="font-mono text-5xl font-extrabold uppercase tracking-tight text-burgundy sm:text-6xl">
              KOSONG
            </p>
            <p className="max-w-xs border-2 border-ink bg-white px-3 py-2 font-mono text-xs font-bold uppercase tracking-wide text-ink">
              Pura-pura punya angka dan menyelinap ke urutan tanpa ketahuan!
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <Badge variant="white" tilt="right">
              CREWMATE
            </Badge>
            <p className="font-mono text-7xl font-extrabold leading-none tracking-tighter text-ink sm:text-8xl">
              {card.number}
            </p>
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-burgundy">
              ANGKA RAHASIAMU
            </p>
          </div>
        )}
      </div>

      <button
        type="button"
        onPointerDown={revealCard}
        onPointerUp={hideCard}
        onPointerLeave={hideCard}
        onPointerCancel={hideCard}
        onContextMenu={(e) => e.preventDefault()}
        className="flex w-full select-none touch-none items-center justify-center gap-3 border-2 border-ink bg-burgundy px-6 py-4 font-mono text-sm font-extrabold uppercase tracking-widest text-cream shadow-brut transition-transform duration-100 active:translate-x-[4px] active:translate-y-[4px] active:shadow-none"
      >
        <Eye className="h-5 w-5" strokeWidth={2.5} />
        {peeking ? 'SEDANG MENGINTIP...' : 'TAHAN UNTUK INTIP'}
      </button>
    </div>
  )
}
