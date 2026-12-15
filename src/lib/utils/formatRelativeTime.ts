import { formatDate } from './formatDate'

export function formatRelativeTime(date: string | null, now: number) {
    if (!date) return 'Recently updated'
    if (!now) return formatDate(date)

    const elapsed = Math.max(0, now - new Date(date).getTime())
    const minutes = Math.floor(elapsed / 60000)
    const hours = Math.floor(minutes / 60)

    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes} min ago`
    if (hours <= 24) return `${hours} hr${hours === 1 ? '' : 's'} ago`

    return formatDate(date)
}
