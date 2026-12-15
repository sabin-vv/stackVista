import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'ghost'
    size?: 'sm' | 'md' | 'lg'
    loading?: boolean
    loadingLabel?: ReactNode
}

const variants = {
    primary: 'bg-(--sv-brand) text-(--sv-brand-ink) hover:brightness-90',
    secondary:
        'border border-(--sv-line) bg-(--sv-surface) text-(--sv-ink) hover:border-(--sv-brand) hover:bg-(--sv-soft)',
    ghost: 'bg-transparent text-(--sv-muted) hover:bg-(--sv-soft) hover:text-(--sv-ink)',
}

const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-3 text-base',
}

export default function Button({
    children,
    variant = 'primary',
    size = 'md',
    className = '',
    type = 'button',
    loading = false,
    loadingLabel = 'Loading...',
    disabled = false,
    ...props
}: ButtonProps) {
    return (
        <button
            {...props}
            type={type}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            className={`inline-flex items-center justify-center rounded-full font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--sv-brand) focus-visible:ring-offset-2 focus-visible:ring-offset-(--sv-bg) disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
        >
            {loading ? loadingLabel : children}
        </button>
    )
}
