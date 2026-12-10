import type { HTMLAttributes } from 'react'

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
    variant?: 'default' | 'feature' | 'security' | 'breaking'
}

const variants = {
    default: 'bg-[var(--sv-soft)] text-[var(--sv-muted)]',
    feature: 'bg-[#e3f5ec] text-[#1f8a5b]',
    security: 'bg-[#fbe7e7] text-[#c43d3d]',
    breaking: 'bg-[#fff0d9] text-[#b36200]',
}

export default function Badge({ children, variant = 'default', className = '', ...props }: BadgeProps) {
    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${variants[variant]} ${className}`}
            {...props}
        >
            {children}
        </span>
    )
}
