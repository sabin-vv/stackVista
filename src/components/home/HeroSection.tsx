import Container from '@/components/ui/Container'

export default function HeroSection() {
    return (
        <section className="py-10 md:py-14">
            <Container>
                <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
                    {/* Featured story */}
                    <div className="rounded-3xl border border-(--sv-line) bg-(--sv-surface) p-8 md:p-10">
                        <span className="text-xs font-bold uppercase tracking-[0.16em] text-(--sv-brand)">
                            Featured story
                        </span>

                        <h1 className="mt-5 max-w-2xl text-3xl font-bold tracking-tight text-(--sv-ink) md:text-5xl">
                            Technology, clearly in focus.
                        </h1>

                        <p className="mt-4 max-w-xl text-base leading-7 text-(--sv-muted)">
                            Your trusted source for the latest technology news, software releases, security updates, and
                            developer tools.
                        </p>
                    </div>

                    {/* Just shipped */}
                    <div className="rounded-3xl border border-(--sv-line) bg-(--sv-surface) p-8">
                        <span className="text-xs font-bold uppercase tracking-[0.16em] text-(--sv-brand)">
                            Just shipped
                        </span>

                        <h2 className="mt-5 text-2xl font-bold text-(--sv-ink)">Latest releases</h2>

                        <p className="mt-3 text-sm leading-6 text-(--sv-muted)">
                            Fresh software updates and product announcements will appear here.
                        </p>
                    </div>
                </div>
            </Container>
        </section>
    )
}
