import { Suspense } from 'react'

import HeroSection from '@/components/home/HeroSection'
import LatestUpdates from '@/components/home/LatestUpdates'
import RecentArticles from '@/components/home/RecentArticles'
import SiteHeader from '@/components/SiteHeader'
import { getPublishedArticles } from '@/lib/supabase/articles'
import SiteFooter from '@/components/SiteFooter'

async function HomeContent() {
    const articles = await getPublishedArticles(10)

    return (
        <>
            <HeroSection articles={articles} />

            <section className="py-10 md:py-14">
                <div className="grid w-full gap-8 px-5 md:px-8 lg:grid-cols-[minmax(0,1fr)_320px] xl:px-12">
                    <LatestUpdates articles={articles.length > 4 ? articles.slice(4) : articles} />

                    <div className="lg:pt-2">
                        <RecentArticles articles={articles} />
                    </div>
                </div>
            </section>
        </>
    )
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
            <SiteFooter />
        </main>
    )
}
