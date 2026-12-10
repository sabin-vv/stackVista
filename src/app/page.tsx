import HeroSection from '@/components/home/HeroSection'
import SiteHeader from '@/components/SiteHeader'

export default function Home() {
    return (
        <main className="min-h-screen bg-(--sv-bg) text-(--sv-ink)">
            <SiteHeader />

            <HeroSection />
        </main>
    )
}
