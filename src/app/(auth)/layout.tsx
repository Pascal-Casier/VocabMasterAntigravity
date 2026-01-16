import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'

export default async function AuthLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const session = await auth()

    if (session) {
        redirect('/dashboard')
    }

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
            padding: 'var(--spacing-lg)'
        }}>
            {children}
        </div>
    )
}
