'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import LinkExtension from '@tiptap/extension-link'
import { createClient } from '@/lib/supabase/client'
import { ARTICLE_CATEGORIES } from '@/config/categories'
import Select from '@/components/ui/Select'
import Button from '@/components/ui/Button'

type Article = {
    id: string
    title: string
    slug: string
    excerpt: string
    content: string
    category: string
    tool_name: string | null
    version: string | null
    status: 'draft' | 'published'
}

function makeSlug(value: string) {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
}

export default function EditArticleContent() {
    const router = useRouter()
    const params = useParams<{ id: string }>()
    const articleId = params.id

    const [article, setArticle] = useState<Article | null>(null)
    const [title, setTitle] = useState('')
    const [slug, setSlug] = useState('')
    const [slugEdited, setSlugEdited] = useState(false)
    const [excerpt, setExcerpt] = useState('')
    const [category, setCategory] = useState<string>(ARTICLE_CATEGORIES[0])
    const [toolName, setToolName] = useState('')
    const [version, setVersion] = useState('')
    const [status, setStatus] = useState<'draft' | 'published'>('draft')
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                link: false,
            }),
            LinkExtension.configure({
                openOnClick: false,
                HTMLAttributes: {
                    class: 'stackvista-link',
                },
            }),
        ],
        content: '',
        editable: true,
        immediatelyRender: false,
        editorProps: {
            attributes: {
                class: 'tiptap min-h-[250px] w-full p-4 text-slate-900 bg-white outline-none cursor-text',
            },
        },
    })

    useEffect(() => {
        let cancelled = false

        async function loadArticle() {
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

                const { data, error: articleError } = await supabase
                    .from('articles')
                    .select('*')
                    .eq('id', articleId)
                    .single()

                if (articleError) throw articleError

                if (cancelled) return

                const savedArticle = data as Article

                setArticle(savedArticle)
                setTitle(savedArticle.title)
                setSlug(savedArticle.slug)
                setExcerpt(savedArticle.excerpt)
                setCategory(savedArticle.category)
                setToolName(savedArticle.tool_name ?? '')
                setVersion(savedArticle.version ?? '')
                setStatus(savedArticle.status)
            } catch (err) {
                if (!cancelled) {
                    setError(err instanceof Error ? err.message : 'Unable to load article.')
                }
            } finally {
                if (!cancelled) setLoading(false)
            }
        }

        void loadArticle()

        return () => {
            cancelled = true
        }
    }, [articleId, router])

    // Load saved content after both the article and editor are ready.
    useEffect(() => {
        if (article && editor) {
            editor.commands.setContent(article.content || '<p></p>')
        }
    }, [article, editor])

    function addLink() {
        if (!editor) return

        const { from, to, empty } = editor.state.selection

        if (empty) {
            alert('Please select some text first.')
            return
        }

        const enteredUrl = window.prompt('Enter link URL', 'https://')

        if (!enteredUrl) return

        let url = enteredUrl.trim()

        if (!/^https?:\/\//i.test(url)) {
            url = `https://${url}`
        }

        try {
            new URL(url)
        } catch {
            alert('Please enter a valid URL.')
            return
        }

        const { state, view } = editor
        const linkMark = state.schema.marks.link

        if (!linkMark) {
            alert('Link extension is not registered.')
            return
        }

        view.dispatch(state.tr.addMark(from, to, linkMark.create({ href: url })))
    }

    async function handleUpdate() {
        if (!article) return

        setError('')

        if (!title.trim() || !slug.trim() || !excerpt.trim()) {
            setError('Please complete the title, slug and description.')
            return
        }

        const content = editor?.getHTML() ?? ''

        if (!content.replace(/<[^>]*>/g, '').trim()) {
            setError('Please enter article content.')
            return
        }

        setSaving(true)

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

            const now = new Date().toISOString()

            const updateData = {
                title: title.trim(),
                slug: slug.trim(),
                excerpt: excerpt.trim(),
                content,
                category,
                tool_name: toolName.trim() || null,
                version: version.trim() || null,
                status,
                updated_at: now,
                published_at: status === 'published' ? (article.status === 'published' ? undefined : now) : null,
            }

            const { error: updateError } = await supabase.from('articles').update(updateData).eq('id', articleId)

            if (updateError) throw updateError

            router.push('/admin/articles')
            router.refresh()
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to update article.')
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return <main className="admin-page min-h-screen bg-slate-100 p-10">Loading article...</main>
    }

    if (error && !article) {
        return (
            <main className="admin-page min-h-screen bg-slate-100 p-10">
                <p className="text-red-600">{error}</p>
                <Link href="/admin/articles" className="text-blue-600">
                    Back to articles
                </Link>
            </main>
        )
    }

    if (!article) return null

    return (
        <main className="admin-page min-h-screen bg-slate-100">
            <header className="bg-white border-b border-slate-200">
                <div className="max-w-5xl mx-auto px-6 py-5">
                    <Link href="/admin/articles" className="text-sm text-blue-600 font-medium">
                        ← Back to articles
                    </Link>
                    <h1 className="text-2xl font-bold text-slate-900 mt-2">Edit article</h1>
                    <p className="text-sm text-slate-500">
                        Edit software updates, technology news, guides, and industry stories.
                    </p>
                </div>
            </header>

            <div className="max-w-5xl mx-auto px-6 py-8">
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
                    <div>
                        <label className="block text-sm font-semibold mb-2 text-slate-900">Article title *</label>
                        <input
                            value={title}
                            onChange={(e) => {
                                setTitle(e.target.value)
                                if (!slugEdited) {
                                    setSlug(makeSlug(e.target.value))
                                }
                            }}
                            placeholder="Enter your article headline"
                            className="w-full border border-slate-300 rounded-lg px-4 py-3 text-slate-900"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold mb-2 text-slate-900">URL slug *</label>
                        <input
                            value={slug}
                            onChange={(e) => {
                                setSlugEdited(true)
                                setSlug(makeSlug(e.target.value))
                            }}
                            placeholder="article-url"
                            className="w-full border border-slate-300 rounded-lg px-4 py-3 text-slate-900"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold mb-2 text-slate-900">Short description *</label>
                        <textarea
                            value={excerpt}
                            onChange={(e) => setExcerpt(e.target.value)}
                            rows={3}
                            placeholder="Summarize the update for the homepage..."
                            className="w-full border border-slate-300 rounded-lg px-4 py-3 text-slate-900"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <div>
                            <Select
                                id="article-category"
                                label="Category"
                                value={category}
                                onChange={setCategory}
                                options={ARTICLE_CATEGORIES.map((item) => ({
                                    label: item,
                                    value: item,
                                }))}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold mb-2 text-slate-900">
                                Tool / Software <span className="font-normal text-slate-400">(Optional)</span>
                            </label>
                            <input
                                value={toolName}
                                onChange={(e) => setToolName(e.target.value)}
                                placeholder="e.g. PostgreSQL"
                                className="w-full border border-slate-300 rounded-lg px-3 py-3 text-slate-900"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold mb-2 text-slate-900">Version</label>
                            <input
                                value={version}
                                onChange={(e) => setVersion(e.target.value)}
                                placeholder="e.g. 18.0"
                                className="w-full border border-slate-300 rounded-lg px-3 py-3 text-slate-900"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold mb-2 text-slate-900">Article content *</label>

                        <div className="border border-slate-300 rounded-lg overflow-hidden">
                            <div className="flex flex-wrap gap-2 p-3 bg-slate-100 border-b">
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    type="button"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => editor?.chain().focus().toggleBold().run()}
                                    className="px-3 py-2 rounded border bg-white text-slate-800"
                                >
                                    B
                                </Button>

                                <Button
                                    variant="secondary"
                                    size="sm"
                                    type="button"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => editor?.chain().focus().toggleItalic().run()}
                                    className="px-3 py-2 rounded border bg-white text-slate-800 italic"
                                >
                                    I
                                </Button>

                                <Button
                                    variant="secondary"
                                    size="sm"
                                    type="button"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
                                    className="px-3 py-2 rounded border bg-white text-slate-800"
                                >
                                    Heading
                                </Button>

                                <Button
                                    variant="secondary"
                                    size="sm"
                                    type="button"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => editor?.chain().focus().toggleBulletList().run()}
                                    className="px-3 py-2 rounded border bg-white text-slate-800"
                                >
                                    • List
                                </Button>

                                <Button
                                    variant="secondary"
                                    size="sm"
                                    type="button"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={addLink}
                                    className="px-3 py-2 rounded border bg-white text-slate-800"
                                >
                                    Link
                                </Button>

                                <Button
                                    variant="secondary"
                                    size="sm"
                                    type="button"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => editor?.chain().focus().unsetLink().run()}
                                    className="px-3 py-2 rounded border bg-white text-slate-800"
                                >
                                    Remove link
                                </Button>
                            </div>

                            <EditorContent editor={editor} className="min-h-62.5 bg-white text-slate-900" />
                        </div>
                    </div>

                    <Select
                        id="article-status"
                        label="Publication status"
                        value={status}
                        onChange={(value) => setStatus(value as 'draft' | 'published')}
                        options={[
                            { label: 'Draft', value: 'draft' },
                            { label: 'Published', value: 'published' },
                        ]}
                    />

                    {error && (
                        <p role="alert" className="text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    <div className="flex justify-between items-center border-t  pt-5">
                        <Link href="/admin/articles" className="text-sm text-blue-600 font-medium">
                            <Button variant="secondary" size="lg" className="rounded-lg">
                                Back
                            </Button>
                        </Link>
                        <div className="flex justify-end gap-3 ">
                            <Button
                                variant="secondary"
                                size="lg"
                                type="button"
                                disabled={saving}
                                onClick={() => router.push('/admin/articles')}
                                className="rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-700"
                            >
                                Cancel
                            </Button>

                            <Button
                                variant="primary"
                                size="lg"
                                loading={saving}
                                loadingLabel="Updating..."
                                type="button"
                                disabled={saving}
                                onClick={handleUpdate}
                                className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                                {saving ? 'Updating...' : 'Update article'}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <style jsx global>{`
                .tiptap a {
                    color: #2563eb !important;
                    text-decoration: underline !important;
                    text-underline-offset: 3px;
                }

                .tiptap ul {
                    list-style-type: disc;
                    padding-left: 1.5rem;
                }

                .tiptap ol {
                    list-style-type: decimal;
                    padding-left: 1.5rem;
                }

                .tiptap h2 {
                    font-size: 1.5rem;
                    font-weight: 700;
                    margin: 1rem 0;
                }

                .tiptap p {
                    margin: 0.5rem 0;
                }
            `}</style>
        </main>
    )
}
