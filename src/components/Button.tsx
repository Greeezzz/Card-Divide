import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'ghost'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: ButtonVariant
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-burgundy text-cream',
  secondary: 'bg-cream text-ink',
  ghost: 'bg-white text-ink',
}

export function Button({
  children,
  variant = 'primary',
  className = '',
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 border-2 border-ink px-5 py-3 font-mono text-sm font-bold uppercase tracking-wider shadow-brut transition-transform duration-100 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brut-sm active:translate-x-[4px] active:translate-y-[4px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-x-0 disabled:hover:translate-y-0 disabled:hover:shadow-brut ${variantClasses[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}
