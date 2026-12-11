export function formatDate(date: string | null) {
    if (!date) return 'Recently published'

    return new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(new Date(date))
}
