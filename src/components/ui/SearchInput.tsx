type SearchInputProps = {
    value: string
    onChange: (value: string) => void
    placeholder?: string
}

export default function SearchInput({ value, onChange, placeholder = 'Search...' }: SearchInputProps) {
    return (
        <div className="relative w-full md:max-w-md">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-(--sv-muted)">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-4 w-4"
                    aria-hidden="true"
                >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-4-4" />
                </svg>
            </span>

            <input
                type="search"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                aria-label="Search articles"
                className="w-full rounded-full border border-(--sv-line) bg-(--sv-surface) py-3 pl-11 pr-4 text-sm text-(--sv-ink) outline-none placeholder:text-(--sv-muted) focus:border-(--sv-brand)"
            />
        </div>
    )
}
