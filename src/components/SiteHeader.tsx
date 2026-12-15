'use client'

import Link from 'next/link'
import { useEffect, useSyncExternalStore } from 'react'

import StackVistaLogo from '@/components/ui/StackVistaLogo'
import Button from '@/components/ui/Button'
import { ARTICLE_CATEGORIES } from '@/config/categories'

type Theme = 'light' | 'dark'

function getTheme(): Theme {
    const savedTheme = localStorage.getItem('stackvista-theme')

    if (savedTheme === 'light' || savedTheme === 'dark') {
        return savedTheme
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function getServerTheme(): Theme {
    return 'light'
}

function subscribeToTheme(callback: () => void) {
    window.addEventListener('storage', callback)
    window.addEventListener('stackvista-theme-change', callback)

    return () => {
        window.removeEventListener('storage', callback)
        window.removeEventListener('stackvista-theme-change', callback)
    }
}

export default function SiteHeader() {
    const theme = useSyncExternalStore(subscribeToTheme, getTheme, getServerTheme)

    useEffect(() => {
        document.documentElement.dataset.theme = theme
    }, [theme])

    function toggleTheme() {
        const nextTheme = theme === 'light' ? 'dark' : 'light'

        localStorage.setItem('stackvista-theme', nextTheme)
        window.dispatchEvent(new Event('stackvista-theme-change'))
    }

    return (
        <header className="sticky top-0 z-50 border-b border-(--sv-line) bg-(--sv-bg)/90 backdrop-blur-xl">
            <div className="w-full px-5 py-3 sm:px-8 lg:px-12 2xl:px-16">
                <div className="flex min-h-16 flex-wrap items-center justify-between gap-4">
                    <StackVistaLogo />

                    <nav
                        id="category-navigation"
                        aria-label="Article categories"
                        className="order-3 flex w-full items-center gap-1 overflow-x-auto rounded-full border border-(--sv-line) bg-(--sv-surface) p-1 md:order-2 md:w-auto"
                    >
                        <Link
                            href="/"
                            className="whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium text-(--sv-muted) transition-colors hover:bg-(--sv-soft) hover:text-(--sv-ink)"
                        >
                            All
                        </Link>

                        {ARTICLE_CATEGORIES.map((category) => (
                            <Link
                                key={category}
                                href={`/?category=${encodeURIComponent(category)}`}
                                className="whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium text-(--sv-muted) transition-colors hover:bg-(--sv-soft) hover:text-(--sv-ink)"
                            >
                                {category}
                            </Link>
                        ))}
                    </nav>

                    <div className="order-2 flex items-center gap-2 md:order-3">
                        <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={toggleTheme}
                            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
                            className="h-9 w-9 rounded-full p-0"
                        >
                            {theme === 'light' ? '☾' : '☀'}
                        </Button>
                    </div>
                </div>
            </div>
        </header>
    )
}
