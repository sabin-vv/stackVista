'use client'

import Link from 'next/link'

import Container from '@/components/ui/Container'
import StackVistaLogo from '@/components/ui/StackVistaLogo'

const footerLinks = [
    { label: 'About', href: '/about' },
    { label: 'Editorial Policy', href: '/editorial-policy' },
    { label: 'Advertise', href: '/advertise' },
    { label: 'Privacy', href: '/privacy' },
    { label: 'Contact', href: '/contact' },
]

export default function SiteFooter() {
    return (
        <footer className="border-t border-(--sv-line) bg-(--sv-surface) py-8">
            <Container>
                <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                    <div>
                        <StackVistaLogo />

                        <p className="mt-3 max-w-md text-sm leading-6 text-(--sv-muted)">
                            StackVista — technology news, software releases, and developer updates.
                        </p>
                    </div>

                    <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-3">
                        {footerLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="text-sm text-(--sv-muted) transition-colors hover:text-(--sv-brand)"
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>
                </div>

                <div className="mt-8 border-t border-(--sv-line) pt-5">
                    <p className="text-xs text-(--sv-muted)">© 2026 StackVista. All rights reserved.</p>
                </div>
            </Container>
        </footer>
    )
}
