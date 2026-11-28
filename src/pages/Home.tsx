import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from 'convex/react'
import { ArrowRight, Check, Plus, Settings2, Users } from 'lucide-react'
import { Badge } from '../components/Badge'
import { Button } from '../components/Button'
import { gameApi } from '../lib/convexApi'
import { getSessionId } from '../lib/session'

export function Home() {
  const navigate = useNavigate()
  const createRoom = useMutation(gameApi.createRoom)
  const joinRoom = useMutation(gameApi.joinRoom)

  const [hostName, setHostName] = useState('')
  const [hostIsPlaying, setHostIsPlaying] = useState(true)
  const [showSettings, setShowSettings] = useState(false)
  const [impostorCount, setImpostorCount] = useState(2)
  const [maxNumber, setMaxNumber] = useState(100)
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState('')

  const [joinCode, setJoinCode] = useState('')
  const [joinName, setJoinName] = useState('')
  const [joining, setJoining] = useState(false)
  const [joinError, setJoinError] = useState('')

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault()
    setCreateError('')
    const trimmed = hostName.trim()
    if (!trimmed) {
      setCreateError('Isi nama kamu dulu sebagai host.')
      return
    }

    setCreating(true)
    try {
      const result = await createRoom({
        hostName: trimmed,
        sessionId: getSessionId(),
        impostorCount,
        maxNumber,
        hostIsPlaying,
      })
      navigate(`/room/${result.code}`)
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : 'Gagal membuat room.',
      )
    } finally {
      setCreating(false)
    }
  }

  const handleJoin = async (e: FormEvent) => {
    e.preventDefault()
    setJoinError('')
    const code = joinCode.trim().toUpperCase()
    const name = joinName.trim()

    if (!code) {
      setJoinError('Masukkan kode room.')
      return
    }
    if (!name) {
      setJoinError('Masukkan nama kamu.')
      return
    }

    setJoining(true)
    try {
      const result = await joinRoom({
        code,
        name,
        sessionId: getSessionId(),
      })
      navigate(`/room/${result.code}`)
    } catch (err) {
      setJoinError(err instanceof Error ? err.message : 'Gagal masuk room.')
    } finally {
      setJoining(false)
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="burgundy" tilt="left">
            LIVE MULTIPLAYER
          </Badge>
          <Badge variant="cream" tilt="right">
            DIVIDE &amp; CONQUER
          </Badge>
        </div>

        <h1 className="font-display text-5xl font-extrabold uppercase leading-[0.95] tracking-[-0.03em] sm:text-7xl">
          DIVIDE <span className="text-burgundy">&amp; SORT</span>
        </h1>

        <p className="max-w-2xl border-l-4 border-burgundy pl-4 text-sm font-bold leading-relaxed text-ink/85 sm:text-base">
          Setiap crewmate dapat angka unik &amp; kata rahasia. Dua impostor dapat kartu kosong tanpa kata dan harus pura-pura tahu. Urutkan angka, lempar argumen, dan tangkap impostornya!
        </p>
      </header>

      <section className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        <form
          onSubmit={handleCreate}
          className="flex flex-col justify-between border-[3px] border-ink bg-white p-6 shadow-brut"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight">
                BUAT ROOM
              </h2>
              <Badge variant="cream">HOST</Badge>
            </div>

            <div>
              <label
                htmlFor="host-name"
                className="mb-1.5 block font-mono text-xs font-bold uppercase tracking-widest"
              >
                Nama Host
              </label>
              <input
                id="host-name"
                type="text"
                maxLength={24}
                placeholder="Mis. Raka"
                value={hostName}
                onChange={(e) => setHostName(e.target.value)}
                className="w-full border-2 border-ink bg-bg px-3.5 py-2.5 font-mono text-sm font-bold text-ink placeholder:text-ink/40 focus:bg-cream focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setHostIsPlaying((prev) => !prev)}
              className="flex w-full items-start gap-3 border-2 border-ink bg-bg p-3 text-left transition-colors hover:bg-cream/50"
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border-2 border-ink ${
                  hostIsPlaying ? 'bg-burgundy text-cream' : 'bg-white'
                }`}
              >
                {hostIsPlaying && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              </span>
              <span className="space-y-0.5">
                <span className="block font-mono text-xs font-extrabold uppercase tracking-wider text-ink">
                  Ikut bermain (dapat kartu)
                </span>
                <span className="block font-mono text-[11px] font-bold leading-snug text-ink/70">
                  {hostIsPlaying
                    ? 'Host ikut gacha angka/impostor.'
                    : 'Mode Moderator: kamu hanya atur game tanpa dapat kartu.'}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowSettings((prev) => !prev)}
              className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-burgundy underline underline-offset-4"
            >
              <Settings2 className="h-3.5 w-3.5" />
              {showSettings ? 'Sembunyikan Pengaturan' : 'Atur Impostor & Angka'}
            </button>

            {showSettings && (
              <div className="grid grid-cols-2 gap-3 border-2 border-ink bg-cream/60 p-3">
                <div>
                  <label
                    htmlFor="impostor-count"
                    className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider"
                  >
                    Impostor
                  </label>
                  <input
                    id="impostor-count"
                    type="number"
                    min={1}
                    max={5}
                    value={impostorCount}
                    onChange={(e) =>
                      setImpostorCount(Math.max(1, Math.min(5, Number(e.target.value) || 1)))
                    }
                    className="w-full border-2 border-ink bg-white px-2.5 py-1.5 font-mono text-sm font-bold focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="max-number"
                    className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider"
                  >
                    Max Angka
                  </label>
                  <input
                    id="max-number"
                    type="number"
                    min={20}
                    max={999}
                    value={maxNumber}
                    onChange={(e) =>
                      setMaxNumber(Math.max(20, Math.min(999, Number(e.target.value) || 100)))
                    }
                    className="w-full border-2 border-ink bg-white px-2.5 py-1.5 font-mono text-sm font-bold focus:outline-none"
                  />
                </div>
              </div>
            )}

            {createError && (
              <p className="border-2 border-ink bg-cream px-3 py-2 font-mono text-xs font-bold text-burgundy">
                {createError}
              </p>
            )}
          </div>

          <Button type="submit" disabled={creating} className="mt-6 w-full">
            <Plus className="h-4 w-4" strokeWidth={3} />
            {creating ? 'MEMBUAT ROOM...' : 'BUAT ROOM BARU'}
          </Button>
        </form>

        <form
          onSubmit={handleJoin}
          className="flex flex-col justify-between border-[3px] border-ink bg-cream p-6 shadow-brut"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight">
                MASUK ROOM
              </h2>
              <Badge variant="white">PLAYER</Badge>
            </div>

            <div>
              <label
                htmlFor="join-code"
                className="mb-1.5 block font-mono text-xs font-bold uppercase tracking-widest"
              >
                Kode Room
              </label>
              <input
                id="join-code"
                type="text"
                maxLength={6}
                placeholder="ABCD"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                className="w-full border-2 border-ink bg-white px-3.5 py-2.5 font-mono text-lg font-extrabold uppercase tracking-[0.2em] text-ink placeholder:tracking-normal placeholder:text-ink/40 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="join-name"
                className="mb-1.5 block font-mono text-xs font-bold uppercase tracking-widest"
              >
                Nama Kamu
              </label>
              <input
                id="join-name"
                type="text"
                maxLength={24}
                placeholder="Mis. Nadia"
                value={joinName}
                onChange={(e) => setJoinName(e.target.value)}
                className="w-full border-2 border-ink bg-white px-3.5 py-2.5 font-mono text-sm font-bold text-ink placeholder:text-ink/40 focus:outline-none"
              />
            </div>

            {joinError && (
              <p className="border-2 border-ink bg-white px-3 py-2 font-mono text-xs font-bold text-burgundy">
                {joinError}
              </p>
            )}
          </div>

          <Button
            type="submit"
            variant="ghost"
            disabled={joining}
            className="mt-6 w-full"
          >
            <ArrowRight className="h-4 w-4" strokeWidth={3} />
            {joining ? 'BERGABUNG...' : 'MASUK DENGAN KODE'}
          </Button>
        </form>
      </section>

      <footer className="mt-10 grid grid-cols-1 gap-3 border-2 border-ink bg-white p-4 shadow-brut-sm sm:grid-cols-3">
        <div className="flex items-start gap-2.5">
          <Users className="mt-0.5 h-4 w-4 shrink-0 text-burgundy" strokeWidth={2.5} />
          <p className="font-mono text-xs font-bold uppercase leading-snug">
            Minimal 4 pemain aktif, disarankan 6+ biar makin seru.
          </p>
        </div>
        <div className="font-mono text-xs font-bold uppercase leading-snug">
          <span className="text-burgundy">1. DIVIDE:</span> Bagi dua kelompok kecil &amp; besar.
        </div>
        <div className="font-mono text-xs font-bold uppercase leading-snug">
          <span className="text-burgundy">2. ARGUE:</span> Lempar clue kata rahasia &amp; cari si kartu kosong.
        </div>
      </footer>
    </main>
  )
}
