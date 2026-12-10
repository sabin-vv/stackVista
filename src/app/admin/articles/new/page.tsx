'use client'

import dynamic from 'next/dynamic'

const NewArticleForm = dynamic(() => import('./NewArticleForm'), {
    ssr: false,
    loading: () => <div className="p-8">Loading article editor...</div>,
})

export default function NewArticlePage() {
    return <NewArticleForm />
}
