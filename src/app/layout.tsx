import type { Metadata } from 'next'
import Providers from '@/components/Providers'
import '@/styles/globals.css'

export const metadata: Metadata = {
    title: 'VocabMaster - Apprendre le vocabulaire français',
    description: 'Application d\'apprentissage du vocabulaire français avec quiz et suivi de progression',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="fr">
            <body>
                <Providers>
                    {children}
                </Providers>
            </body>
        </html>
    )
}
