import { Suspense } from 'react'

import HeroSection from '@/components/home/HeroSection'
import SiteHeader from '@/components/SiteHeader'
import { getPublishedArticles } from '@/lib/supabase/articles'

async function HomeContent() {
    const articles = await getPublishedArticles(10)

    return <HeroSection articles={articles} />
}

export default function Home() {
    return (
        <main className="min-h-screen bg-(--sv-bg) text-(--sv-ink)">
            <SiteHeader />

            <Suspense
                fallback={
                    <div className="py-20 text-center text-(--sv-muted)">Loading latest technology updates...</div>
                }
            >
                <HomeContent />
            </Suspense>
        </main>
    )
}
