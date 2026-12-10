import type { HTMLAttributes } from 'react'

type ContainerProps = HTMLAttributes<HTMLDivElement>

export default function Container({ className = '', children, ...props }: ContainerProps) {
    return (
        <div className={`mx-auto w-full max-w-290 px-5 ${className}`} {...props}>
            {children}
        </div>
    )
}
