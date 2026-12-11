import sanitizeHtml from 'sanitize-html'

export function sanitizeArticleHtml(html: string): string {
    return sanitizeHtml(html, {
        allowedTags: [...sanitizeHtml.defaults.allowedTags, 'h1', 'h2', 'img'],
        allowedAttributes: {
            ...sanitizeHtml.defaults.allowedAttributes,
            a: ['href', 'name', 'target', 'rel'],
            img: ['src', 'alt', 'title', 'width', 'height'],
        },
        allowedSchemes: ['http', 'https', 'mailto'],
        transformTags: {
            a: sanitizeHtml.simpleTransform('a', {
                target: '_blank',
                rel: 'noopener noreferrer',
            }),
        },
    })
}
