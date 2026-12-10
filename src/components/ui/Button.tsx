import type { ButtonHTMLAttributes } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'ghost'
    size?: 'sm' | 'md' | 'lg'
}

const variants = {
    primary: 'bg-[#1f4fe0] text-white hover:bg-[#193fc0]',
    secondary: 'border border-[var(--sv-line)] bg-[var(--sv-surface)] text-[var(--sv-ink)] hover:border-[#1f4fe0]',
    ghost: 'bg-transparent text-[var(--sv-muted)] hover:bg-[var(--sv-soft)] hover:text-[var(--sv-ink)]',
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
    ...props
}: ButtonProps) {
    return (
        <button
            type={type}
            className={`inline-flex items-center justify-center rounded-full font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
            {...props}
        >
            {children}
        </button>
    )
}
