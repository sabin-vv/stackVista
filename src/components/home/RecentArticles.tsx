import Link from 'next/link'

type Article = {
    id: string
    title: string
    slug: string
    category: string | null
    published_at: string | null
}

type RecentArticlesProps = {
    articles: Article[]
}

function formatDate(date: string | null) {
    if (!date) return 'Recently published'

    return new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(new Date(date))
}

export default function RecentArticles({ articles }: RecentArticlesProps) {
    const recentArticles = articles.slice(0, 3)

    return (
        <aside className="rounded-2xl border border-(--sv-line) bg-(--sv-surface) p-6">
            <h2 className="text-lg font-bold text-(--sv-ink)">Recent articles</h2>

            <p className="mt-1 text-sm text-(--sv-muted)">Recently published technology updates.</p>

            {recentArticles.length > 0 ? (
                <ol className="mt-5 divide-y divide-(--sv-line)">
                    {recentArticles.map((article, index) => (
                        <li key={article.id} className="py-4 first:pt-0 last:pb-0">
                            <Link href={`/articles/${article.slug}`} className="group block">
                                <div className="flex items-start gap-3">
                                    <span className="text-sm font-bold text-(--sv-brand)">
                                        {String(index + 1).padStart(2, '0')}
                                    </span>

                                    <div className="min-w-0">
                                        <h3 className="font-semibold leading-5 text-(--sv-ink) transition-colors group-hover:text-(--sv-brand)">
                                            {article.title}
                                        </h3>

                                        <p className="mt-2 text-xs text-(--sv-muted)">
                                            {article.category || 'Technology'}
                                            {' · '}
                                            {formatDate(article.published_at)}
                                        </p>
                                    </div>
                                </div>
                            </Link>
                        </li>
                    ))}
                </ol>
            ) : (
                <p className="mt-5 text-sm text-(--sv-muted)">No recent articles yet.</p>
            )}
        </aside>
    )
}
