import type { MetadataRoute } from 'next'
import { createClient } from '@/lib/supabase/server'
import { env } from '../config/env'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const siteUrl = env.NEXT_PUBLIC_SITE_URL!.replace(/\/$/, '')

    const supabase = await createClient()

    const { data: articles, error } = await supabase
        .from('articles')
        .select('slug, published_at')
        .eq('status', 'published')
        .order('published_at', { ascending: false })

    if (error) {
        console.error('Error generating sitemap:', error)
        throw new Error('Unable to generate sitemap.')
    }

    const articleUrls: MetadataRoute.Sitemap = (articles ?? []).map((article) => ({
        url: `${siteUrl}/articles/${article.slug}`,
        lastModified: article.published_at ? new Date(article.published_at) : undefined,
    }))

    return [
        {
            url: siteUrl,
            lastModified: new Date(),
        },
        ...articleUrls,
    ]
}
