'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import LinkExtension from '@tiptap/extension-link'
import { createClient } from '@/lib/supabase/client'
import { ARTICLE_CATEGORIES } from '@/config/categories'
import Select from '@/components/ui/Select'
import Button from '@/components/ui/Button'

function makeSlug(value: string) {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
}

export default function NewArticleForm() {
    const router = useRouter()

    const [title, setTitle] = useState('')
    const [slug, setSlug] = useState('')
    const [slugEdited, setSlugEdited] = useState(false)
    const [excerpt, setExcerpt] = useState('')
    const [category, setCategory] = useState<string>(ARTICLE_CATEGORIES[0])
    const [toolName, setToolName] = useState('')
    const [version, setVersion] = useState('')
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

    function addLink() {
        if (!editor) return

        const { from, to, empty } = editor.state.selection

        if (empty) {
            alert('Please select some text first.')
            return
        }

        const selectedText = editor.state.doc.textBetween(from, to)

        const enteredUrl = window.prompt(`Enter URL for "${selectedText}"`, 'https://')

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

        // Apply the link directly to the selected text range.
        const { state, view } = editor

        const linkMark = state.schema.marks.link

        if (!linkMark) {
            alert('Link extension is not registered.')
            return
        }

        const transaction = state.tr.addMark(from, to, linkMark.create({ href: url }))

        view.dispatch(transaction)
    }

    async function handleSave(status: 'draft' | 'published') {
        setError('')

        if (!title.trim()) {
            setError('Please enter an article title.')
            return
        }

        if (!slug.trim()) {
            setError('Please enter a URL slug.')
            return
        }

        if (!excerpt.trim()) {
            setError('Please enter a short description.')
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

            const { error: insertError } = await supabase.from('articles').insert({
                title: title.trim(),
                slug: slug.trim(),
                excerpt: excerpt.trim(),
                content,
                category,
                tool_name: toolName.trim() || null,
                version: version.trim() || null,
                status,
                updated_at: now,
                published_at: status === 'published' ? now : null,
            })

            if (insertError) throw insertError

            router.push('/admin/articles')
            router.refresh()
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to save the article.')
        } finally {
            setSaving(false)
        }
    }

    return (
        <main className="admin-page min-h-screen bg-slate-100">
            <header className="bg-white border-b border-slate-200">
                <div className="max-w-5xl mx-auto px-6 py-5">
                    <h1 className="text-2xl font-bold text-slate-900 mt-2">Create new article</h1>

                    <p className="text-sm text-slate-500">
                        Write and publish software updates, technology news, guides, and industry stories.
                    </p>
                </div>
            </header>

            <div className="max-w-5xl mx-auto px-6 py-8">
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
                    {/* Article title */}

                    <div>
                        <label className="block text-sm font-semibold mb-2 text-slate-900">Article title *</label>

                        <input
                            name="new-article-title"
                            autoComplete="off"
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

                    {/* URL slug */}

                    <div>
                        <label className="block text-sm font-semibold mb-2 text-slate-900">URL slug *</label>

                        <input
                            name="new-article-slug"
                            autoComplete="off"
                            value={slug}
                            onChange={(e) => {
                                setSlugEdited(true)
                                setSlug(makeSlug(e.target.value))
                            }}
                            placeholder="article-url"
                            className="w-full border border-slate-300 rounded-lg px-4 py-3 text-slate-900"
                        />
                    </div>

                    {/* Excerpt */}

                    <div>
                        <label className="block text-sm font-semibold mb-2 text-slate-900">Short description *</label>

                        <textarea
                            name="new-article-excerpt"
                            autoComplete="off"
                            value={excerpt}
                            onChange={(e) => setExcerpt(e.target.value)}
                            rows={3}
                            placeholder="Summarize the update for the homepage..."
                            className="w-full border border-slate-300 rounded-lg px-4 py-3 text-slate-900"
                        />
                    </div>

                    {/* Category and software details */}

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <div>
                            <Select
                                id="article-category"
                                label="Category"
                                value={category}
                                onChange={setCategory}
                                options={ARTICLE_CATEGORIES.map((category) => ({
                                    label: category,
                                    value: category,
                                }))}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold mb-2 text-slate-900">
                                Tool / Software <span className="font-normal text-slate-400">(Optional)</span>
                            </label>

                            <input
                                name="new-article-tool"
                                autoComplete="off"
                                value={toolName}
                                onChange={(e) => setToolName(e.target.value)}
                                placeholder="e.g. PostgreSQL"
                                className="w-full border border-slate-300 rounded-lg px-3 py-3 text-slate-900"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold mb-2 text-slate-900">Version</label>

                            <input
                                name="new-article-version"
                                autoComplete="off"
                                value={version}
                                onChange={(e) => setVersion(e.target.value)}
                                placeholder="e.g. 18.0"
                                className="w-full border border-slate-300 rounded-lg px-3 py-3 text-slate-900"
                            />
                        </div>
                    </div>

                    {/* Rich text editor */}

                    <div>
                        <label className="block text-sm font-semibold mb-2 text-slate-900">Article content *</label>

                        <div className="border border-slate-300 rounded-lg overflow-hidden">
                            {/* Toolbar */}

                            <div className="flex flex-wrap gap-2 p-3 bg-slate-100 border-b border-slate-200">
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    type="button"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => editor?.chain().focus().toggleBold().run()}
                                    className={`px-3 py-2 rounded border text-sm font-bold ${
                                        editor?.isActive('bold')
                                            ? 'bg-blue-100 border-blue-400 text-blue-800'
                                            : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-200'
                                    }`}
                                >
                                    B
                                </Button>

                                <Button
                                    variant="secondary"
                                    size="sm"
                                    type="button"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => editor?.chain().focus().toggleItalic().run()}
                                    className={`px-3 py-2 rounded border text-sm italic ${
                                        editor?.isActive('italic')
                                            ? 'bg-blue-100 border-blue-400 text-blue-800'
                                            : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-200'
                                    }`}
                                >
                                    I
                                </Button>

                                <Button
                                    variant="secondary"
                                    size="sm"
                                    type="button"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
                                    className={`px-3 py-2 rounded border text-sm ${
                                        editor?.isActive('heading', { level: 2 })
                                            ? 'bg-blue-100 border-blue-400 text-blue-800'
                                            : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-200'
                                    }`}
                                >
                                    Heading
                                </Button>

                                <Button
                                    variant="secondary"
                                    size="sm"
                                    type="button"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => editor?.chain().focus().toggleBulletList().run()}
                                    className={`px-3 py-2 rounded border text-sm ${
                                        editor?.isActive('bulletList')
                                            ? 'bg-blue-100 border-blue-400 text-blue-800'
                                            : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-200'
                                    }`}
                                >
                                    • List
                                </Button>

                                <Button
                                    variant="secondary"
                                    size="sm"
                                    type="button"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={addLink}
                                    className={`px-3 py-2 rounded border text-sm ${
                                        editor?.isActive('link')
                                            ? 'bg-blue-100 border-blue-400 text-blue-800'
                                            : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-200'
                                    }`}
                                >
                                    Link
                                </Button>

                                <Button
                                    variant="secondary"
                                    size="sm"
                                    type="button"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => editor?.chain().focus().unsetLink().run()}
                                    className="px-3 py-2 rounded border border-slate-300 bg-white text-slate-800 text-sm hover:bg-slate-200"
                                >
                                    Remove link
                                </Button>
                            </div>

                            {/* Editor writing area */}

                            <div className="min-h-75 bg-white">
                                <EditorContent editor={editor} className="min-h-62.5 text-slate-900" />
                            </div>
                        </div>

                        {/* Temporary live HTML preview */}
                    </div>

                    {/* Error message */}

                    {error && (
                        <p role="alert" className="text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    {/* Save and publish */}

                    <div className="flex justify-between items-center border-t pt-5">
                        <Link href="/admin/articles" className="text-sm text-blue-600 font-medium">
                            <Button variant="secondary" size="lg" className="rounded-lg">
                                Back
                            </Button>
                        </Link>
                        <div className="flex flex-wrap justify-end gap-3 ">
                            <Button
                                variant="secondary"
                                size="lg"
                                type="button"
                                disabled={saving}
                                onClick={() => handleSave('draft')}
                                className="rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                            >
                                {saving ? 'Saving...' : 'Save as draft'}
                            </Button>

                            <Button
                                variant="primary"
                                size="lg"
                                loading={saving}
                                loadingLabel="Publishing..."
                                type="button"
                                disabled={saving}
                                onClick={() => handleSave('published')}
                                className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                                {saving ? 'Saving...' : 'Publish article'}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Link styling */}

            <style jsx global>{`
                .tiptap a,
                .tiptap a.stackvista-link {
                    color: #2563eb !important;
                    text-decoration: underline !important;
                    text-underline-offset: 3px;
                    cursor: pointer;
                }

                .tiptap a:hover {
                    color: #1d4ed8 !important;
                    text-decoration-thickness: 2px !important;
                }

                .tiptap ul {
                    list-style-type: disc;
                    padding-left: 1.5rem;
                    margin: 0.75rem 0;
                }

                .tiptap ol {
                    list-style-type: decimal;
                    padding-left: 1.5rem;
                    margin: 0.75rem 0;
                }

                .tiptap li {
                    padding-left: 0.25rem;
                    margin: 0.25rem 0;
                }

                .tiptap p {
                    margin: 0.5rem 0;
                }

                .tiptap h2 {
                    font-size: 1.5rem;
                    font-weight: 700;
                    margin: 1rem 0;
                }

                .tiptap strong {
                    font-weight: 700;
                }

                .tiptap em {
                    font-style: italic;
                }
            `}</style>
        </main>
    )
}
