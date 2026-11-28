import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery } from 'convex/react'
import { ArrowLeft, Check, Copy, Eye, Play, Share2, Shield } from 'lucide-react'
import { Badge } from '../components/Badge'
import { Button } from '../components/Button'
import { NumberCard } from '../components/NumberCard'
import { PlayerList } from '../components/PlayerList'
import { RevealBoard } from '../components/RevealBoard'
import { gameApi } from '../lib/convexApi'
import { getSessionId } from '../lib/session'

const statusLabel: Record<'lobby' | 'playing' | 'finished', string> = {
  lobby: 'LOBBY',
  playing: 'DISKUSI',
  finished: 'REVEAL',
}

export function Room() {
  const { code = '' } = useParams<{ code: string }>()
  const normalizedCode = code.trim().toUpperCase()
  const sessionId = getSessionId()

  const roomState = useQuery(
    gameApi.getRoomState,
    normalizedCode ? { code: normalizedCode, sessionId } : 'skip',
  )

  const currentRound = roomState?.room.round

  const shouldFetchCard =
    Boolean(normalizedCode) &&
    Boolean(roomState?.me) &&
    Boolean(roomState?.me?.isPlaying) &&
    roomState?.room.status === 'playing' &&
    currentRound !== undefined

  const myCard = useQuery(
    gameApi.getMyCard,
    shouldFetchCard && currentRound !== undefined
      ? { code: normalizedCode, sessionId, round: currentRound }
      : 'skip',
  )

  const shouldFetchReveal =
    Boolean(normalizedCode) &&
    Boolean(roomState?.me) &&
    roomState?.room.status === 'finished' &&
    currentRound !== undefined

  const revealBoard = useQuery(
    gameApi.getRevealBoard,
    shouldFetchReveal && currentRound !== undefined
      ? { code: normalizedCode, sessionId, round: currentRound }
      : 'skip',
  )

  const joinRoom = useMutation(gameApi.joinRoom)
  const toggleHostPlaying = useMutation(gameApi.toggleHostPlaying)
  const startGame = useMutation(gameApi.startGame)
  const revealCards = useMutation(gameApi.revealCards)
  const playAgain = useMutation(gameApi.playAgain)

  const [inlineName, setInlineName] = useState('')
  const [joining, setJoining] = useState(false)
  const [actionError, setActionError] = useState('')
  const [busyAction, setBusyAction] = useState(false)
  const [copied, setCopied] = useState<'code' | 'link' | null>(null)

  const handleCopyCode = async () => {
    await navigator.clipboard.writeText(normalizedCode)
    setCopied('code')
    setTimeout(() => setCopied(null), 1600)
  }

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(window.location.href)
    setCopied('link')
    setTimeout(() => setCopied(null), 1600)
  }

  const handleInlineJoin = async (e: FormEvent) => {
    e.preventDefault()
    setActionError('')
    const trimmed = inlineName.trim()
    if (!trimmed) {
      setActionError('Masukkan nama kamu dulu.')
      return
    }
    setJoining(true)
    try {
      await joinRoom({
        code: normalizedCode,
        name: trimmed,
        sessionId,
      })
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Gagal bergabung.')
    } finally {
      setJoining(false)
    }
  }

  const runHostAction = async (fn: () => Promise<unknown>) => {
    setActionError('')
    setBusyAction(true)
    try {
      await fn()
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Aksi gagal.')
    } finally {
      setBusyAction(false)
    }
  }

  if (roomState === undefined) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12">
        <div className="border-[3px] border-ink bg-white p-8 text-center shadow-brut">
          <p className="font-mono text-sm font-bold uppercase tracking-widest">
            Memuat room {normalizedCode}...
          </p>
        </div>
      </main>
    )
  }

  if (roomState === null) {
    return (
      <main className="mx-auto max-w-xl px-4 py-12">
        <div className="space-y-5 border-[3px] border-ink bg-white p-8 shadow-brut">
          <Badge variant="burgundy">404 ROOM</Badge>
          <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight">
            ROOM <span className="text-burgundy">{normalizedCode}</span> TIDAK DITEMUKAN
          </h1>
          <p className="font-mono text-xs font-bold uppercase leading-relaxed text-ink/75">
            Pastikan kode room benar atau buat room baru dari halaman utama.
          </p>
          <Link to="/" className="inline-block">
            <Button variant="secondary">
              <ArrowLeft className="h-4 w-4" />
              KEMBALI KE HOME
            </Button>
          </Link>
        </div>
      </main>
    )
  }

  const { room, players, me } = roomState
  const activePlayers = players.filter((player) => player.isPlaying)
  const minPlayers = Math.max(4, room.impostorCount + 2)
  const canStart = activePlayers.length >= minPlayers

  if (!me) {
    return (
      <main className="mx-auto max-w-xl px-4 py-12">
        <div className="space-y-6 border-[3px] border-ink bg-white p-6 shadow-brut sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="cream">ROOM {room.code}</Badge>
            <Badge variant="burgundy">{statusLabel[room.status]}</Badge>
          </div>

          {room.status !== 'lobby' ? (
            <div className="space-y-4">
              <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight">
                GAME SUDAH <span className="text-burgundy">DIMULAI</span>
              </h1>
              <p className="font-mono text-xs font-bold uppercase leading-relaxed text-ink/75">
                Pemain baru tidak bisa masuk setelah kartu dibagikan. Tunggu ronde berikutnya saat host kembali ke lobby.
              </p>
              <Link to="/" className="inline-block">
                <Button variant="secondary">
                  <ArrowLeft className="h-4 w-4" />
                  KEMBALI KE HOME
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleInlineJoin} className="space-y-4">
              <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight">
                GABUNG KE <span className="text-burgundy">LOBBY</span>
              </h1>
              <p className="font-mono text-xs font-bold uppercase text-ink/75">
                Sudah ada {activePlayers.length} pemain aktif menunggu di room ini.
              </p>
              <div>
                <label
                  htmlFor="inline-name"
                  className="mb-1.5 block font-mono text-xs font-bold uppercase tracking-widest"
                >
                  Nama Kamu
                </label>
                <input
                  id="inline-name"
                  type="text"
                  maxLength={24}
                  placeholder="Masukkan namamu"
                  value={inlineName}
                  onChange={(e) => setInlineName(e.target.value)}
                  className="w-full border-2 border-ink bg-bg px-3.5 py-2.5 font-mono text-sm font-bold focus:bg-cream focus:outline-none"
                />
              </div>
              {actionError && (
                <p className="border-2 border-ink bg-cream px-3 py-2 font-mono text-xs font-bold text-burgundy">
                  {actionError}
                </p>
              )}
              <Button type="submit" disabled={joining} className="w-full">
                {joining ? 'BERGABUNG...' : 'MASUK LOBBY'}
              </Button>
            </form>
          )}
        </div>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-[3px] border-ink bg-white p-4 shadow-brut sm:p-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="burgundy">{statusLabel[room.status]}</Badge>
            <Badge variant="cream">RONDE {room.round}</Badge>
            <Badge variant="white">{room.impostorCount} IMPOSTOR</Badge>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-ink/70">
              KODE:
            </span>
            <span className="font-mono text-2xl font-extrabold tracking-[0.18em] text-ink">
              {room.code}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            onClick={handleCopyCode}
            className="px-3 py-2 text-xs"
          >
            {copied === 'code' ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied === 'code' ? 'TERSALIN' : 'KODE'}
          </Button>
          <Button
            variant="ghost"
            onClick={handleCopyLink}
            className="px-3 py-2 text-xs"
          >
            {copied === 'link' ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Share2 className="h-3.5 w-3.5" />
            )}
            {copied === 'link' ? 'LINK TERSALIN' : 'SHARE LINK'}
          </Button>
        </div>
      </header>

      {actionError && (
        <div className="mb-6 border-2 border-ink bg-cream px-4 py-3 font-mono text-xs font-bold uppercase text-burgundy shadow-brut-sm">
          {actionError}
        </div>
      )}

      {room.status === 'lobby' && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight">
              PEMAIN DI <span className="text-burgundy">LOBBY</span>
            </h1>
            <Badge variant="white">
              {activePlayers.length} AKTIF · RENTANG 1–{room.maxNumber}
            </Badge>
          </div>

          <PlayerList players={players} />

          {me.isHost ? (
            <div className="space-y-3 border-[3px] border-ink bg-cream p-5 shadow-brut">
              <button
                type="button"
                disabled={busyAction}
                onClick={() =>
                  runHostAction(() =>
                    toggleHostPlaying({
                      code: room.code,
                      sessionId,
                      isPlaying: !me.isPlaying,
                    }),
                  )
                }
                className="flex w-full items-start gap-3 border-2 border-ink bg-white p-3 text-left transition-colors hover:bg-bg disabled:opacity-60"
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border-2 border-ink ${
                    me.isPlaying ? 'bg-burgundy text-cream' : 'bg-white'
                  }`}
                >
                  {me.isPlaying && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                </span>
                <span className="space-y-0.5">
                  <span className="block font-mono text-xs font-extrabold uppercase tracking-wider text-ink">
                    Host ikut bermain (dapat kartu)
                  </span>
                  <span className="block font-mono text-[11px] font-bold leading-snug text-ink/70">
                    {me.isPlaying
                      ? 'Kamu ikut diundi dapat angka atau jadi impostor.'
                      : 'Mode Moderator: kamu hanya memimpin game tanpa kartu.'}
                  </span>
                </span>
              </button>

              <Button
                onClick={() =>
                  runHostAction(() =>
                    startGame({ code: room.code, sessionId }),
                  )
                }
                disabled={!canStart || busyAction}
                className="w-full"
              >
                <Play className="h-4 w-4" strokeWidth={3} />
                {busyAction ? 'MEMBAGI KARTU...' : 'MULAI GAME'}
              </Button>
              {!canStart && (
                <p className="text-center font-mono text-xs font-bold uppercase text-burgundy">
                  Butuh minimal {minPlayers} pemain aktif ({minPlayers - activePlayers.length} lagi) untuk mulai.
                </p>
              )}
            </div>
          ) : (
            <div className="border-2 border-ink bg-white px-4 py-3 text-center font-mono text-xs font-bold uppercase tracking-wider">
              Menunggu <span className="text-burgundy">Host</span> menekan tombol Mulai...
            </div>
          )}
        </section>
      )}

      {room.status === 'playing' && (
        <section className="space-y-6">
          <div className="space-y-2">
            <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight">
              FASE <span className="text-burgundy">DISKUSI</span>
            </h1>
            <p className="font-mono text-xs font-bold uppercase leading-relaxed text-ink/75">
              Urutkan diri dari angka terkecil ke terbesar dan lempar clue kata rahasia untuk menjebak impostor!
            </p>
          </div>

          {me.isPlaying ? (
            <NumberCard card={myCard} />
          ) : (
            <div className="space-y-3 border-[3px] border-ink bg-cream p-6 text-center shadow-brut">
              <div className="mx-auto flex h-12 w-12 items-center justify-center border-2 border-ink bg-white">
                <Shield className="h-6 w-6 text-burgundy" strokeWidth={2.5} />
              </div>
              <Badge variant="burgundy">PANEL MODERATOR</Badge>
              <p className="font-display text-2xl font-extrabold uppercase tracking-tight">
                KAMU TIDAK IKUT MAIN RONDE INI
              </p>
              <p className="mx-auto max-w-sm font-mono text-xs font-bold uppercase leading-relaxed text-ink/80">
                Pimpin jalannya diskusi para pemain dan tekan tombol Buka Semua Kartu di bawah saat mereka selesai berurut.
              </p>
            </div>
          )}

          <div className="border-2 border-ink bg-white p-4 shadow-brut-sm">
            <p className="mb-2 font-mono text-xs font-bold uppercase tracking-widest text-ink/70">
              PEMAIN AKTIF ({activePlayers.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {activePlayers.map((p) => (
                <Badge key={p.id} variant={p.isMe ? 'cream' : 'white'}>
                  {p.name}
                </Badge>
              ))}
            </div>
          </div>

          {me.isHost ? (
            <Button
              variant="secondary"
              onClick={() =>
                runHostAction(() =>
                  revealCards({ code: room.code, sessionId }),
                )
              }
              disabled={busyAction}
              className="w-full"
            >
              <Eye className="h-4 w-4" strokeWidth={2.5} />
              {busyAction ? 'MEMBUKA KARTU...' : 'BUKA SEMUA KARTU (REVEAL)'}
            </Button>
          ) : (
            <div className="border-2 border-ink bg-white px-4 py-3 text-center font-mono text-xs font-bold uppercase tracking-wider">
              Host akan membuka semua kartu setelah diskusi selesai.
            </div>
          )}
        </section>
      )}

      {room.status === 'finished' && (
        <RevealBoard
          data={revealBoard ?? undefined}
          isHost={me.isHost}
          onPlayAgain={() =>
            runHostAction(() => playAgain({ code: room.code, sessionId }))
          }
          isResetting={busyAction}
        />
      )}
    </main>
  )
}
