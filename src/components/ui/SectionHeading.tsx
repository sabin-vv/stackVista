import type { ReactNode } from 'react'

type SectionHeadingProps = {
    title: string
    description?: string
    action?: ReactNode
}

export default function SectionHeading({ title, description, action }: SectionHeadingProps) {
    return (
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
                <h2 className="text-xl font-bold tracking-tight text-(--sv-ink)">{title}</h2>

                {description && <p className="mt-1 text-sm text-(--sv-muted)">{description}</p>}
            </div>

            {action && <div>{action}</div>}
        </div>
    )
}
