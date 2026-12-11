'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'

import Badge from '@/components/ui/Badge'
import SectionHeading from '@/components/ui/SectionHeading'
import SearchInput from '../ui/SearchInput'
import { formatDate } from '@/lib/utils/formatDate'
import { ARTICLE_CATEGORIES } from '@/config/categories'
import Select from '../ui/Select'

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

const categoryOptions = [
    { label: 'All categories', value: 'All' },
    ...ARTICLE_CATEGORIES.map((category) => ({
        label: category,
        value: category,
    })),
]

export default function LatestUpdates({ articles }: LatestUpdatesProps) {
    const [search, setSearch] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('All')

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

                {/* Search and category filters */}
                <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <SearchInput value={search} onChange={setSearch} placeholder="Search a tool or version" />

                    <div className="flex flex-wrap items-center gap-2">
                        <Select
                            id="article-category"
                            label="Category"
                            value={selectedCategory}
                            onChange={setSelectedCategory}
                            options={categoryOptions}
                            placeholder="Choose a category"
                        />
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
