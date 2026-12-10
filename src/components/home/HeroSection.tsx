import Container from '@/components/ui/Container'

type Article = {
    id: string
    title: string
    slug: string
    excerpt: string | null
    content: string
    category: string | null
    tool_name: string | null
    version: string | null
    published_at: string | null
}

type HeroSectionProps = {
    articles: Article[]
}

function formatDate(date: string | null) {
    if (!date) return 'Recently published'

    return new Date(date).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    })
}

export default function HeroSection({ articles }: HeroSectionProps) {
    const featuredArticle = articles[0]
    const latestArticles = articles.slice(1, 4)

    return (
        <section className="py-10 md:py-14">
            <Container>
                <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
                    {/* Featured story */}
                    <div className="rounded-3xl border border-(--sv-line) bg-(--sv-surface) p-8 md:p-10">
                        <span className="text-xs font-bold uppercase tracking-[0.16em] text-(--sv-brand)">
                            Featured story
                        </span>

                        {featuredArticle ? (
                            <>
                                <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-(--sv-muted)">
                                    {featuredArticle.category && <span>{featuredArticle.category}</span>}

                                    <span>·</span>
                                    <span>{formatDate(featuredArticle.published_at)}</span>
                                </div>

                                <h1 className="mt-4 max-w-2xl text-3xl font-bold tracking-tight text-(--sv-ink) md:text-5xl">
                                    {featuredArticle.title}
                                </h1>

                                <p className="mt-4 max-w-xl text-base leading-7 text-(--sv-muted)">
                                    {featuredArticle.excerpt || 'Read the latest technology update from StackVista.'}
                                </p>

                                {(featuredArticle.tool_name || featuredArticle.version) && (
                                    <p className="mt-5 text-sm text-(--sv-muted)">
                                        {featuredArticle.tool_name}
                                        {featuredArticle.version && ` · Version ${featuredArticle.version}`}
                                    </p>
                                )}
                            </>
                        ) : (
                            <>
                                <h1 className="mt-5 max-w-2xl text-3xl font-bold tracking-tight text-(--sv-ink) md:text-5xl">
                                    Technology, clearly in focus.
                                </h1>

                                <p className="mt-4 max-w-xl text-base leading-7 text-(--sv-muted)">
                                    Your trusted source for the latest technology news, software releases, security
                                    updates, and developer tools.
                                </p>
                            </>
                        )}
                    </div>

                    {/* Just shipped */}
                    <div className="rounded-3xl border border-(--sv-line) bg-(--sv-surface) p-8">
                        <span className="text-xs font-bold uppercase tracking-[0.16em] text-(--sv-brand)">
                            Just shipped
                        </span>

                        <h2 className="mt-5 text-2xl font-bold text-(--sv-ink)">Latest releases</h2>

                        {latestArticles.length > 0 ? (
                            <div className="mt-5 divide-y divide-(--sv-line)">
                                {latestArticles.map((article) => (
                                    <article key={article.id} className="py-4 first:pt-0 last:pb-0">
                                        <p className="text-xs text-(--sv-muted)">
                                            {article.category || 'Technology'}
                                            {' · '}
                                            {formatDate(article.published_at)}
                                        </p>

                                        <h3 className="mt-2 font-semibold leading-6 text-(--sv-ink)">
                                            {article.title}
                                        </h3>

                                        {article.tool_name && (
                                            <p className="mt-1 text-xs text-(--sv-muted)">
                                                {article.tool_name}
                                                {article.version && ` · ${article.version}`}
                                            </p>
                                        )}
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <p className="mt-3 text-sm leading-6 text-(--sv-muted)">
                                {featuredArticle
                                    ? 'More software updates and product announcements will appear here.'
                                    : 'Fresh software updates and product announcements will appear here.'}
                            </p>
                        )}
                    </div>
                </div>
            </Container>
        </section>
    )
}
