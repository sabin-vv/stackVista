'use client'

import { Suspense } from 'react'
import EditArticleContent from './EditArticleContent'

export default function EditArticlePage() {
    return (
        <Suspense fallback={<div className="p-8 text-sm text-gray-500">Loading article editor...</div>}>
            <EditArticleContent />
        </Suspense>
    )
}
