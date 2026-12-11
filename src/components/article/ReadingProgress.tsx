'use client'

import { useEffect, useState } from 'react'

export default function ReadingProgress() {
    const [progress, setProgress] = useState(0)

    useEffect(() => {
        function updateProgress() {
            const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight

            if (scrollableHeight <= 0) {
                setProgress(0)
                return
            }

            const currentProgress = (window.scrollY / scrollableHeight) * 100

            setProgress(Math.min(100, Math.max(0, currentProgress)))
        }

        updateProgress()

        window.addEventListener('scroll', updateProgress, { passive: true })
        window.addEventListener('resize', updateProgress)

        return () => {
            window.removeEventListener('scroll', updateProgress)
            window.removeEventListener('resize', updateProgress)
        }
    }, [])

    return (
        <div
            className="fixed left-0 top-0 z-100 h-1 w-full bg-transparent"
            aria-label="Reading progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
        >
            <div className="h-full bg-(--sv-brand) transition-[width] duration-150" style={{ width: `${progress}%` }} />
        </div>
    )
}
