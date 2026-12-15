import Button from './Button'

type ModalProps = {
    open: boolean
    title: string
    description?: string
    confirmLabel?: string
    cancelLabel?: string
    loading?: boolean
    onConfirm: () => void
    onCancel: () => void
}

export default function Modal({
    open,
    title,
    description,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    loading = false,
    onConfirm,
    onCancel,
}: ModalProps) {
    if (!open) return null

    return (
        <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-6"
            role="presentation"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !loading) onCancel()
            }}
        >
            <div
                className="w-full max-w-md rounded-2xl border border-(--sv-line) bg-(--sv-surface) p-6 text-(--sv-ink) shadow-2xl"
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
            >
                <h2 id="modal-title" className="text-xl font-bold">
                    {title}
                </h2>

                {description && <p className="mt-2 text-sm leading-6 text-(--sv-muted)">{description}</p>}

                <div className="mt-6 flex justify-end gap-3">
                    <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={onCancel}
                        disabled={loading}
                        className="rounded-lg px-4 py-2 text-(--sv-muted) hover:text-(--sv-ink)"
                    >
                        {cancelLabel}
                    </Button>

                    <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={onConfirm}
                        disabled={loading}
                        className="rounded-lg bg-(--sv-sec) hover:bg-(--sv-sec)"
                    >
                        {loading ? 'Deleting...' : confirmLabel}
                    </Button>
                </div>
            </div>
        </div>
    )
}
