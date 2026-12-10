import type { HTMLAttributes } from 'react'

type SurfaceProps = HTMLAttributes<HTMLDivElement>

export default function Surface({ children, className = '', ...props }: SurfaceProps) {
    return (
        <div className={`rounded-[20px] border border-(--sv-line) bg-(--sv-surface) ${className}`} {...props}>
            {children}
        </div>
    )
}
