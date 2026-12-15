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
    const [currentPage, setCurrentPage] = useState(1)
    const [deletingId, setDeletingId] = useState<string | null>(null)

    const pageSize = 10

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

    async function handleDelete(article: Article) {
        const confirmed = window.confirm(`Delete “${article.title}”? This action cannot be undone.`)

        if (!confirmed) return

        setDeletingId(article.id)
        setError('')

        try {
            const supabase = createClient()
            const { error: deleteError } = await supabase.from('articles').delete().eq('id', article.id)

            if (deleteError) throw deleteError

            setArticles((previous) => previous.filter((item) => item.id !== article.id))
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not delete the article.')
        } finally {
            setDeletingId(null)
        }
    }

    const totalPages = Math.ceil(articles.length / pageSize)
    const page = Math.min(currentPage, Math.max(totalPages, 1))
    const firstArticleIndex = (page - 1) * pageSize
    const visibleArticles = articles.slice(firstArticleIndex, firstArticleIndex + pageSize)

    return (
        <main className="admin-page min-h-screen bg-slate-100">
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
                                    {visibleArticles.map((article) => (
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
                                                <div className="flex items-center gap-3">
                                                    <Link
                                                        href={`/admin/articles/${article.id}/edit`}
                                                        className="text-sm font-semibold text-blue-600 hover:text-blue-800"
                                                    >
                                                        Edit
                                                    </Link>

                                                    <button
                                                        type="button"
                                                        onClick={() => void handleDelete(article)}
                                                        disabled={deletingId === article.id}
                                                        className="text-sm font-semibold text-red-600 hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        {deletingId === article.id ? 'Deleting...' : 'Delete'}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {articles.length > 0 && (
                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">
                                <p className="text-sm text-slate-500">
                                    Showing {firstArticleIndex + 1}–
                                    {Math.min(firstArticleIndex + pageSize, articles.length)} of {articles.length}
                                </p>

                                {totalPages > 1 && (
                                    <nav aria-label="Article pages" className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setCurrentPage((previous) => Math.max(previous - 1, 1))}
                                            disabled={page === 1}
                                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            Previous
                                        </button>

                                        {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                                            <button
                                                key={pageNumber}
                                                type="button"
                                                onClick={() => setCurrentPage(pageNumber)}
                                                aria-current={page === pageNumber ? 'page' : undefined}
                                                className={`h-9 min-w-9 rounded-lg px-2 text-sm font-medium ${
                                                    page === pageNumber
                                                        ? 'bg-blue-600 text-white'
                                                        : 'border border-slate-300 text-slate-700 hover:bg-slate-50'
                                                }`}
                                            >
                                                {pageNumber}
                                            </button>
                                        ))}

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setCurrentPage((previous) => Math.min(previous + 1, totalPages))
                                            }
                                            disabled={page === totalPages}
                                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            Next
                                        </button>
                                    </nav>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </main>
    )
}
