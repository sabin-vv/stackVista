'use client'

import { useMemo, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'

import Badge from '@/components/ui/Badge'
import SectionHeading from '@/components/ui/SectionHeading'
import SearchInput from '../ui/SearchInput'
import { formatRelativeTime } from '@/lib/utils/formatRelativeTime'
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
    updated_at: string | null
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

let currentTime = 0
let clockTimer: ReturnType<typeof setInterval> | null = null
const clockListeners = new Set<() => void>()

function subscribeToClock(listener: () => void) {
    clockListeners.add(listener)

    if (clockListeners.size === 1) {
        currentTime = Date.now()
        clockTimer = setInterval(() => {
            currentTime = Date.now()
            clockListeners.forEach((callback) => callback())
        }, 60_000)
    }

    return () => {
        clockListeners.delete(listener)

        if (clockListeners.size === 0 && clockTimer) {
            clearInterval(clockTimer)
            clockTimer = null
        }
    }
}

function getClockSnapshot() {
    return currentTime
}

function getServerClockSnapshot() {
    return 0
}

export default function LatestUpdates({ articles }: LatestUpdatesProps) {
    const [search, setSearch] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('All')
    const now = useSyncExternalStore(subscribeToClock, getClockSnapshot, getServerClockSnapshot)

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
                            <Link
                                key={article.id}
                                href={`/articles/${article.slug}`}
                                className="group block"
                            >
                                <article className="flex h-full flex-col rounded-2xl border border-(--sv-line) bg-(--sv-surface) p-6 transition-colors group-hover:border-(--sv-brand)">
                                    <div className="flex flex-wrap items-center gap-2 text-xs text-(--sv-muted)">
                                        <Badge variant="default">{article.category || 'Technology'}</Badge>

                                        {article.tool_name && <span>{article.tool_name}</span>}
                                        {article.version && <span>({article.version})</span>}
                                    </div>

                                    <h3 className="mt-5 text-xl font-bold leading-snug text-(--sv-ink) group-hover:text-(--sv-brand)">
                                        {article.title}
                                    </h3>

                                    <p className="mt-3 flex-1 text-sm leading-6 text-(--sv-muted)">
                                        {article.excerpt || 'Read the latest update on StackVista.'}
                                    </p>

                                    <div className="mt-5 border-t border-(--sv-line) pt-4 text-xs text-(--sv-muted)">
                                        Updated {formatRelativeTime(article.updated_at || article.published_at, now)}
                                    </div>
                                </article>
                            </Link>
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
