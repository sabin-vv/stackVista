import Image from 'next/image'
import Link from 'next/link'

export default function StackVistaLogo() {
    return (
        <Link href="/" aria-label="StackVista homepage">
            <Image
                src="/StackVista-logo-light.png"
                alt="StackVista"
                width={520}
                height={174}
                preload
                className="sv-logo-light h-12 w-auto object-contain"
            />

            <Image
                src="/StackVista-logo-dark.png"
                alt="StackVista"
                width={520}
                height={174}
                className="sv-logo-dark h-12 w-auto object-contain"
            />
        </Link>
    )
}
