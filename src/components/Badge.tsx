import type { ReactNode } from 'react'

type BadgeVariant = 'cream' | 'burgundy' | 'white'
type BadgeTilt = 'none' | 'left' | 'right'

interface BadgeProps {
  children: ReactNode
  variant?: BadgeVariant
  tilt?: BadgeTilt
  className?: string
}

const variantClasses: Record<BadgeVariant, string> = {
  cream: 'bg-cream text-ink',
  burgundy: 'bg-burgundy text-cream',
  white: 'bg-white text-ink',
}

const tiltClasses: Record<BadgeTilt, string> = {
  none: '',
  left: '-rotate-1',
  right: 'rotate-1',
}

export function Badge({
  children,
  variant = 'cream',
  tilt = 'none',
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 border-2 border-ink px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest shadow-brut-sm ${variantClasses[variant]} ${tiltClasses[tilt]} ${className}`}
    >
      {children}
    </span>
  )
}
