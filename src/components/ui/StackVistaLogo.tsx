import Link from 'next/link'

type StackVistaLogoProps = {
    className?: string
}

export default function StackVistaLogo({ className = '' }: StackVistaLogoProps) {
    return (
        <Link
            href="/"
            aria-label="StackVista homepage"
            className={`inline-flex items-center gap-2.5 text-[22px] font-extrabold tracking-tight text-(--sv-ink) no-underline ${className}`}
        >
            <span aria-hidden="true" className="h-4 w-4 rounded-md bg-[#1f4fe0]" />
            StackVista
        </Link>
    )
}
