export const ARTICLE_CATEGORIES = [
    'Software Updates',
    'Artificial Intelligence',
    'Cybersecurity',
    'Cloud & DevOps',
    'Programming',
    'Databases',
    'Technology Trends',
    'Industry News',
    'Tutorials & Guides',
] as const

export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number]
