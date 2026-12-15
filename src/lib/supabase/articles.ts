import { createClient } from '@/lib/supabase/server'

export async function getPublishedArticles(limit = 10) {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('articles')
        .select('id, title, slug, excerpt, content, category, tool_name, version, published_at, updated_at')
        .eq('status', 'published')
        .order('published_at', { ascending: false })
        .limit(limit)

    if (error) {
        console.error('Error fetching published articles:', error)
        return []
    }

    return data ?? []
}
