'use client'

import { useEffect, useState } from 'react'

export default function ReadingProgress() {
    const [progress, setProgress] = useState(0)

    useEffect(() => {
        let animationFrame = 0

        function updateProgress() {
            cancelAnimationFrame(animationFrame)

            animationFrame = requestAnimationFrame(() => {
                const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight

                const currentProgress = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0

                setProgress(Math.min(100, Math.max(0, currentProgress)))
            })
        }

        updateProgress()

        window.addEventListener('scroll', updateProgress, { passive: true })
        window.addEventListener('resize', updateProgress)

        return () => {
            cancelAnimationFrame(animationFrame)
            window.removeEventListener('scroll', updateProgress)
            window.removeEventListener('resize', updateProgress)
        }
    }, [])

    return (
        <div
            className="fixed left-0 top-0 z-100 h-1 w-full"
            role="progressbar"
            aria-label="Reading progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
        >
            <div className="h-full bg-(--sv-brand)" style={{ width: `${progress}%` }} />
        </div>
    )
}
