'use client'

import { useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import Button from './Button'

type SelectOption = {
    label: string
    value: string
}

type SelectProps = {
    label?: string
    value: string
    onChange: (value: string) => void
    options: SelectOption[]
    placeholder?: string
    disabled?: boolean
    error?: string
    id?: string
}

export default function Select({
    label,
    value,
    onChange,
    options,
    placeholder = 'Select an option',
    disabled = false,
    error,
    id,
}: SelectProps) {
    const generatedId = useId()
    const selectId = id || generatedId
    const containerRef = useRef<HTMLDivElement>(null)
    const [open, setOpen] = useState(false)
    const [activeIndex, setActiveIndex] = useState(0)

    const selectedOption = options.find((option) => option.value === value)
    const longestOptionLength = Math.max(placeholder.length, ...options.map((option) => option.label.length))
    const selectWidth = `${Math.min(Math.max(longestOptionLength + 8, 14), 34)}ch`

    useEffect(() => {
        function handleOutsideClick(event: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setOpen(false)
            }
        }

        function handleEscape(event: KeyboardEvent) {
            if (event.key === 'Escape') setOpen(false)
        }

        document.addEventListener('mousedown', handleOutsideClick)
        document.addEventListener('keydown', handleEscape)

        return () => {
            document.removeEventListener('mousedown', handleOutsideClick)
            document.removeEventListener('keydown', handleEscape)
        }
    }, [])

    function chooseOption(option: SelectOption) {
        onChange(option.value)
        setOpen(false)
    }

    function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
        if (disabled) return

        if (event.key === 'ArrowDown') {
            event.preventDefault()
            setOpen(true)
            setActiveIndex((current) => Math.min(current + 1, options.length - 1))
        }

        if (event.key === 'ArrowUp') {
            event.preventDefault()
            setOpen(true)
            setActiveIndex((current) => Math.max(current - 1, 0))
        }

        if (event.key === 'Enter' || event.key === ' ') {
            if (open && options[activeIndex]) {
                event.preventDefault()
                chooseOption(options[activeIndex])
            } else {
                event.preventDefault()
                setOpen(true)
            }
        }
    }

    return (
        <div
            ref={containerRef}
            style={{ '--select-width': selectWidth } as CSSProperties}
            className="relative w-full min-w-0 md:w-(--select-width) md:max-w-full"
        >
            {label && (
                <label id={`${selectId}-label`} className="mb-2 block text-sm font-medium text-(--sv-ink)">
                    {label}
                </label>
            )}

            <Button
                id={selectId}
                type="button"
                variant="secondary"
                size="md"
                disabled={disabled}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={`${selectId}-options`}
                aria-labelledby={label ? `${selectId}-label` : undefined}
                aria-describedby={error ? `${selectId}-error` : undefined}
                onClick={() => {
                    setOpen((current) => !current)
                    setActiveIndex(
                        Math.max(
                            0,
                            options.findIndex((option) => option.value === value),
                        ),
                    )
                }}
                onKeyDown={handleKeyDown}
                className={`w-full! justify-between! rounded-xl px-4 py-3 text-left font-normal ${
                    error
                        ? 'border-(--sv-sec)'
                        : 'border-(--sv-line) hover:border-(--sv-brand) focus:border-(--sv-brand) focus:ring-4 focus:ring-(--sv-brand)/10'
                } ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
            >
                <span className={selectedOption ? 'text-(--sv-ink)' : 'text-(--sv-muted)'}>
                    {selectedOption?.label || placeholder}
                </span>

                <svg
                    className={`h-4 w-4 shrink-0 text-(--sv-muted) transition-transform ${open ? 'rotate-180' : ''}`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                >
                    <path d="m7 10 5 5 5-5" />
                </svg>
            </Button>

            {open && !disabled && (
                <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-(--sv-line) bg-(--sv-surface) p-1.5 shadow-2xl shadow-black/10">
                    <div
                        id={`${selectId}-options`}
                        role="listbox"
                        aria-label={label || placeholder}
                        className="select-options max-h-64 overflow-y-auto"
                    >
                        {options.map((option, index) => {
                            const selected = option.value === value
                            const active = index === activeIndex

                            return (
                                <Button
                                    key={option.value}
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    role="option"
                                    aria-selected={selected}
                                    onMouseEnter={() => setActiveIndex(index)}
                                    onClick={() => chooseOption(option)}
                                    className={`w-full! justify-between! gap-3 rounded-xl px-3 py-3 text-left text-sm font-normal ${
                                        selected
                                            ? 'bg-(--sv-soft) font-semibold text-(--sv-brand)'
                                            : active
                                              ? 'bg-(--sv-soft) text-(--sv-ink)'
                                              : 'text-(--sv-ink) hover:bg-(--sv-soft)'
                                    }`}
                                >
                                    <span className="whitespace-normal wrap-break-word leading-5">{option.label}</span>

                                    {selected && (
                                        <svg
                                            className="h-4 w-4 shrink-0"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            aria-hidden="true"
                                        >
                                            <path d="m5 12 4 4L19 6" />
                                        </svg>
                                    )}
                                </Button>
                            )
                        })}
                    </div>
                </div>
            )}

            {error && (
                <p id={`${selectId}-error`} className="mt-2 text-xs text-(--sv-sec)" role="alert">
                    {error}
                </p>
            )}
        </div>
    )
}
