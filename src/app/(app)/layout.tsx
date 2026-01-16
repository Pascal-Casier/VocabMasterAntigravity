import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import Navbar from '@/components/layout/Navbar'

export default async function AppLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const session = await auth()

    if (!session) {
        redirect('/login')
    }

    return (
        <div>
            <Navbar />
            <main style={{ minHeight: 'calc(100vh - 65px)' }}>
                {children}
            </main>
        </div>
    )
}
