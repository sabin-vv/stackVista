'use client'

import { useEffect, useSyncExternalStore } from 'react'
import Button from '@/components/ui/Button'

type Theme = 'light' | 'dark'

function getTheme(): Theme {
    const savedTheme = localStorage.getItem('stackvista-theme')

    if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme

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

export default function AdminThemeSync() {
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
        <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            className="fixed right-6 top-5 z-60 h-10 w-10 rounded-full p-0 shadow-sm"
        >
            {theme === 'light' ? '☾' : '☀'}
        </Button>
    )
}
