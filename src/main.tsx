import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ConvexProvider, ConvexReactClient } from 'convex/react'
import { App } from './App'
import './index.css'

const convexUrl = import.meta.env.VITE_CONVEX_URL as string | undefined

function MissingConvexBanner() {
  return (
    <main className="mx-auto max-w-xl px-4 py-16">
      <div className="space-y-4 border-[3px] border-ink bg-white p-8 shadow-brut">
        <span className="inline-block border-2 border-ink bg-burgundy px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-cream">
          SETUP CONVEX
        </span>
        <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight">
          VITE_CONVEX_URL BELUM DISET
        </h1>
        <p className="font-mono text-xs font-bold leading-relaxed text-ink/80">
          Jalankan <code className="bg-cream px-1.5 py-0.5">npx convex dev</code> di root proyek untuk login Convex dan otomatis mengisi{' '}
          <code className="bg-cream px-1.5 py-0.5">.env.local</code>, lalu restart{' '}
          <code className="bg-cream px-1.5 py-0.5">npm run dev</code>.
        </p>
      </div>
    </main>
  )
}

const rootElement = document.getElementById('root')!

if (!convexUrl) {
  createRoot(rootElement).render(
    <StrictMode>
      <MissingConvexBanner />
    </StrictMode>,
  )
} else {
  const convex = new ConvexReactClient(convexUrl)
  createRoot(rootElement).render(
    <StrictMode>
      <ConvexProvider client={convex}>
        <App />
      </ConvexProvider>
    </StrictMode>,
  )
}
