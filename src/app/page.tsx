import SiteHeader from '@/components/SiteHeader'

export default function Home() {
    return (
        <main className="min-h-screen bg-(--sv-bg) text-(--sv-ink)">
            <SiteHeader />

            <div className="mx-auto max-w-290 px-5 py-16">
                <h1 className="text-4xl font-bold">Technology, clearly in focus.</h1>

                <p className="mt-3 text-(--sv-muted)">StackVista public homepage.</p>
            </div>
        </main>
    )
}
