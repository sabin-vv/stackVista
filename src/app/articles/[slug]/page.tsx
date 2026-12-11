import { cache, Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'
import { createClient } from '@/lib/supabase/server'
import { sanitizeArticleHtml } from '@/lib/utils/sanitizeHtml'
import ReadingProgress from '@/components/article/ReadingProgress'

type ArticlePageProps = {
    params: Promise<{ slug: string }>
}

const getPublishedArticle = cache(async (slug: string) => {
    const supabase = await createClient()

    const { data: article, error } = await supabase
        .from('articles')
        .select('id, title, slug, excerpt, content, category, tool_name, version, published_at')
        .eq('slug', slug)
        .eq('status', 'published')
        .maybeSingle()

    if (error) {
        console.error('Error fetching article:', error)
        throw new Error('Unable to load article.')
    }

    return article
})

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
    const { slug } = await params
    const article = await getPublishedArticle(slug)

    if (!article) {
        notFound()
    }

    const description = article.excerpt || article.title
    const canonicalUrl = `/articles/${article.slug}`

    return {
        title: `${article.title} | StackVista`,
        description,
        alternates: {
            canonical: canonicalUrl,
        },
        openGraph: {
            title: article.title,
            description,
            url: canonicalUrl,
            siteName: 'StackVista',
            type: 'article',
            publishedTime: article.published_at ?? undefined,
        },
        twitter: {
            card: 'summary',
            title: article.title,
            description,
        },
    }
}

async function ArticleContent({ params }: ArticlePageProps) {
    const { slug } = await params
    const article = await getPublishedArticle(slug)

    if (!article) {
        notFound()
    }

    const publishedDate = article.published_at
        ? new Intl.DateTimeFormat('en-GB', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              timeZone: 'UTC',
          }).format(new Date(article.published_at))
        : 'Recently published'

    const safeContent = sanitizeArticleHtml(article.content ?? '')

    return (
        <article className="mx-auto w-full max-w-205 px-5 py-12">
            <p className="mb-3 text-sm text-(--sv-brand)">{article.category}</p>

            <h1 className="mb-4 text-3xl font-bold text-(--sv-ink) md:text-5xl">{article.title}</h1>

            <p className="mb-6 text-lg text-(--sv-muted)">{article.excerpt}</p>

            <div className="mb-8 text-sm text-(--sv-muted)">{publishedDate}</div>

            <div className="article-content" dangerouslySetInnerHTML={{ __html: safeContent }} />
        </article>
    )
}

export default function ArticlePage({ params }: ArticlePageProps) {
    return (
        <main className="min-h-screen bg-(--sv-bg)">
            <ReadingProgress />
            <SiteHeader />

            <Suspense fallback={<div className="mx-auto max-w-205 px-5 py-20">Loading article...</div>}>
                <ArticleContent params={params} />
            </Suspense>

            <SiteFooter />
        </main>
    )
}
