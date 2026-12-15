import AdminThemeSync from '@/components/AdminThemeSync'

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <>
            <AdminThemeSync />
            {children}
        </>
    )
}
