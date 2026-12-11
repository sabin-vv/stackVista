'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'

import Badge from '@/components/ui/Badge'
import SectionHeading from '@/components/ui/SectionHeading'
import SearchInput from '../ui/SearchInput'
import { formatDate } from '@/lib/utils/formatDate'

type Article = {
    id: string
    title: string
    slug: string
    excerpt: string | null
    category: string | null
    tool_name: string | null
    version: string | null
    published_at: string | null
}

type LatestUpdatesProps = {
    articles: Article[]
}

export default function LatestUpdates({ articles }: LatestUpdatesProps) {
    const [search, setSearch] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('All')

    const categories = useMemo(() => {
        return [
            'All',
            ...Array.from(
                new Set(
                    articles
                        .map((article) => article.category)
                        .filter((category): category is string => Boolean(category)),
                ),
            ),
        ]
    }, [articles])

    const filteredArticles = useMemo(() => {
        const query = search.trim().toLowerCase()

        return articles.filter((article) => {
            const matchesCategory = selectedCategory === 'All' || article.category === selectedCategory

            const searchableText = [
                article.title,
                article.excerpt,
                article.tool_name,
                article.version,
                article.category,
            ]
                .filter(Boolean)
                .join(' ')
                .toLowerCase()

            const matchesSearch = !query || searchableText.includes(query)

            return matchesCategory && matchesSearch
        })
    }, [articles, search, selectedCategory])

    return (
        <section className="py-10">
            <div>
                <SectionHeading
                    title="Latest updates"
                    description="Stay informed with the latest software releases, technology news, and product updates."
                />

                {/* Search */}

                {/* Search and category filters */}
                <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <SearchInput value={search} onChange={setSearch} placeholder="Search a tool or version" />

                    <div className="flex flex-wrap items-center gap-2">
                        {categories.map((category) => {
                            const isActive = selectedCategory === category

                            return (
                                <button
                                    key={category}
                                    type="button"
                                    onClick={() => setSelectedCategory(category)}
                                    aria-pressed={isActive}
                                    className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                                        isActive
                                            ? 'border-(--sv-brand) bg-(--sv-brand) text-white'
                                            : 'border-(--sv-line) bg-(--sv-surface) text-(--sv-muted) hover:border-(--sv-brand) hover:text-(--sv-ink)'
                                    }`}
                                >
                                    {category}
                                </button>
                            )
                        })}
                    </div>
                </div>

                {/* Article cards */}
                <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {filteredArticles.length > 0 ? (
                        filteredArticles.map((article) => (
                            <article
                                key={article.id}
                                className="flex flex-col rounded-2xl border border-(--sv-line) bg-(--sv-surface) p-6 transition-colors hover:border-(--sv-brand)"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <Badge variant="default">{article.category || 'Technology'}</Badge>

                                    <span className="text-xs text-(--sv-muted)">
                                        {formatDate(article.published_at)}
                                    </span>
                                </div>

                                <h3 className="mt-5 text-xl font-bold leading-snug text-(--sv-ink)">{article.title}</h3>

                                <p className="mt-3 flex-1 text-sm leading-6 text-(--sv-muted)">
                                    {article.excerpt || 'Read the latest update on StackVista.'}
                                </p>

                                {(article.tool_name || article.version) && (
                                    <p className="mt-4 text-xs text-(--sv-muted)">
                                        {article.tool_name}
                                        {article.version && ` · ${article.version}`}
                                    </p>
                                )}

                                <Link
                                    href={`/articles/${article.slug}`}
                                    className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-(--sv-brand) hover:underline"
                                >
                                    Read article
                                    <span aria-hidden="true">→</span>
                                </Link>
                            </article>
                        ))
                    ) : (
                        <div className="rounded-2xl border border-(--sv-line) bg-(--sv-surface) p-6 md:col-span-2 lg:col-span-3">
                            <p className="text-sm text-(--sv-muted)">
                                No matching articles found. Try another search or category.
                            </p>
                        </div>
                    )}
                </div>

                <p className="mt-6 text-xs text-(--sv-muted)">
                    Showing {filteredArticles.length} of {articles.length} articles
                </p>
            </div>
        </section>
    )
}
