'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type Article = {
    id: string
    title: string
    slug: string
    category: string
    status: 'draft' | 'published'
    updated_at: string
}

export default function ArticlesPage() {
    const router = useRouter()

    const [articles, setArticles] = useState<Article[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [retry, setRetry] = useState(0)

    useEffect(() => {
        let cancelled = false

        async function fetchArticles() {
            try {
                const supabase = createClient()

                const {
                    data: { user },
                    error: authError,
                } = await supabase.auth.getUser()

                if (authError || !user) {
                    router.replace('/admin/login')
                    return
                }

                const { data: admin, error: adminError } = await supabase
                    .from('admin_users')
                    .select('user_id')
                    .eq('user_id', user.id)
                    .maybeSingle()

                if (adminError || !admin) {
                    await supabase.auth.signOut()
                    router.replace('/admin/login')
                    return
                }

                const { data, error: articlesError } = await supabase
                    .from('articles')
                    .select('id, title, slug, category, status, updated_at')
                    .order('updated_at', { ascending: false })

                if (articlesError) throw articlesError

                if (!cancelled) {
                    setArticles((data ?? []) as Article[])
                    setError('')
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err instanceof Error ? err.message : 'Could not load articles.')
                }
            } finally {
                if (!cancelled) {
                    setLoading(false)
                }
            }
        }

        void fetchArticles()

        return () => {
            cancelled = true
        }
    }, [router, retry])

    function handleRetry() {
        setLoading(true)
        setError('')
        setRetry((previous) => previous + 1)
    }

    return (
        <main className="min-h-screen bg-slate-100">
            <header className="bg-white border-b border-slate-200">
                <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
                    <div>
                        <Link href="/admin" className="text-2xl font-bold text-slate-900">
                            StackVista
                        </Link>
                        <p className="text-sm text-slate-500">Article management</p>
                    </div>

                    <Link href="/admin" className="text-sm font-medium text-slate-600 hover:text-blue-600">
                        Back to dashboard
                    </Link>
                </div>
            </header>

            <div className="max-w-6xl mx-auto px-6 py-10">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Articles</h1>
                        <p className="text-slate-500 mt-1">Create, edit and publish your technology updates.</p>
                    </div>

                    <Link
                        href="/admin/articles/new"
                        className="rounded-lg bg-blue-600 text-white px-5 py-3 font-semibold text-center hover:bg-blue-700"
                    >
                        + New article
                    </Link>
                </div>

                {loading ? (
                    <p className="text-slate-500">Loading articles...</p>
                ) : error ? (
                    <div className="bg-white border border-red-200 rounded-xl p-6">
                        <p role="alert" className="text-red-600">
                            {error}
                        </p>
                        <button onClick={handleRetry} className="mt-4 text-sm font-semibold text-blue-600">
                            Try again
                        </button>
                    </div>
                ) : articles.length === 0 ? (
                    <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
                        <h2 className="text-xl font-semibold text-slate-900">No articles yet</h2>
                        <p className="text-slate-500 mt-2">Your articles will appear here once you create them.</p>
                        <Link
                            href="/admin/articles/new"
                            className="inline-block mt-5 rounded-lg bg-blue-600 text-white px-5 py-3 font-semibold hover:bg-blue-700"
                        >
                            Create your first article
                        </Link>
                    </div>
                ) : (
                    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 border-b border-slate-200">
                                    <tr>
                                        <th className="px-5 py-4 text-sm font-semibold text-slate-600">Article</th>
                                        <th className="px-5 py-4 text-sm font-semibold text-slate-600">Category</th>
                                        <th className="px-5 py-4 text-sm font-semibold text-slate-600">Status</th>
                                        <th className="px-5 py-4 text-sm font-semibold text-slate-600">Last updated</th>
                                        <th className="px-5 py-4 text-sm font-semibold text-slate-600">Action</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {articles.map((article) => (
                                        <tr key={article.id} className="hover:bg-slate-50">
                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-slate-900">{article.title}</p>
                                                <p className="text-xs text-slate-400 mt-1">/{article.slug}</p>
                                            </td>

                                            <td className="px-5 py-4 text-sm text-slate-600">{article.category}</td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                                        article.status === 'published'
                                                            ? 'bg-green-100 text-green-700'
                                                            : 'bg-amber-100 text-amber-700'
                                                    }`}
                                                >
                                                    {article.status}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-sm text-slate-500">
                                                {new Date(article.updated_at).toLocaleDateString()}
                                            </td>

                                            <td className="px-5 py-4">
                                                <Link
                                                    href={`/admin/articles/${article.id}/edit`}
                                                    className="text-sm font-semibold text-blue-600 hover:text-blue-800"
                                                >
                                                    Edit
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </main>
    )
}
