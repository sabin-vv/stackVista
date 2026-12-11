'use client'

import Container from '@/components/ui/Container'
import Button from '@/components/ui/Button'

export default function NewsletterSection() {
    return (
        <section id="newsletter" className="py-10 md:py-14">
            <Container>
                <div className="grid gap-6 rounded-3xl border border-(--sv-line) bg-(--sv-soft) p-8 md:grid-cols-2 md:items-center md:p-10">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-(--sv-brand)">
                            StackVista Weekly
                        </p>

                        <h2 className="mt-3 text-3xl font-bold tracking-tight text-(--sv-ink)">
                            One email. Every Friday.
                        </h2>

                        <p className="mt-3 max-w-lg text-sm leading-6 text-(--sv-muted)">
                            The week&apos;s important software updates, with what to do about each. Five minutes to
                            read.
                        </p>
                    </div>

                    <form className="flex flex-col gap-3 sm:flex-row" onSubmit={(event) => event.preventDefault()}>
                        <input
                            type="email"
                            required
                            placeholder="you@company.com"
                            aria-label="Email address"
                            className="min-w-0 flex-1 rounded-xl border border-(--sv-line) bg-(--sv-surface) px-4 py-3 text-sm text-(--sv-ink) outline-none placeholder:text-(--sv-muted) focus:border-(--sv-brand)"
                        />

                        <Button type="submit" variant="primary">
                            Subscribe
                        </Button>
                    </form>
                </div>
            </Container>
        </section>
    )
}
