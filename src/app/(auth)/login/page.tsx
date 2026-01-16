'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { BookOpen, Mail, Lock, LogIn } from 'lucide-react'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import styles from '../auth.module.css'

export default function LoginPage() {
    const router = useRouter()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            const result = await signIn('credentials', {
                email,
                password,
                redirect: false,
            })

            if (result?.error) {
                setError('Email ou mot de passe incorrect')
            } else {
                router.push('/dashboard')
                router.refresh()
            }
        } catch (err) {
            setError('Une erreur est survenue')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Card className={styles.authCard}>
            <div className={styles.header}>
                <div className={styles.logoContainer}>
                    <BookOpen size={40} className={styles.logo} />
                </div>
                <h1 className={styles.title}>Connexion</h1>
                <p className={styles.subtitle}>Bienvenue sur VocabMaster</p>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
                {error && (
                    <div className={styles.error}>
                        {error}
                    </div>
                )}

                <Input
                    type="email"
                    label="Email"
                    placeholder="votre@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <Input
                    type="password"
                    label="Mot de passe"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <Button type="submit" disabled={loading} size="lg">
                    <LogIn size={20} />
                    {loading ? 'Connexion...' : 'Se connecter'}
                </Button>
            </form>

            <div className={styles.footer}>
                <p>
                    Pas encore de compte ?{' '}
                    <Link href="/register" className={styles.link}>
                        S'inscrire
                    </Link>
                </p>
            </div>
        </Card>
    )
}
