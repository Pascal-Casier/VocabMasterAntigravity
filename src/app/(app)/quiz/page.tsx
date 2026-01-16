'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Trophy, Play } from 'lucide-react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import styles from './quiz.module.css'

interface Dictionary {
    id: string
    name: string
    _count: { words: number }
}

export default function QuizPage() {
    const router = useRouter()
    const [dictionaries, setDictionaries] = useState<Dictionary[]>([])
    const [selectedDictionaries, setSelectedDictionaries] = useState<string[]>([])
    const [questionCount, setQuestionCount] = useState(10)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchDictionaries()
    }, [])

    const fetchDictionaries = async () => {
        try {
            const res = await fetch('/api/dictionaries')
            const data = await res.json()
            setDictionaries(data.filter((d: Dictionary) => d._count.words > 0))
        } catch (error) {
            console.error('Error fetching dictionaries:', error)
        } finally {
            setLoading(false)
        }
    }

    const toggleDictionary = (id: string) => {
        setSelectedDictionaries(prev =>
            prev.includes(id)
                ? prev.filter(d => d !== id)
                : [...prev, id]
        )
    }

    const handleStartQuiz = () => {
        if (selectedDictionaries.length === 0) {
            alert('Veuillez sélectionner au moins un dictionnaire')
            return
        }

        const params = new URLSearchParams({
            dictionaries: selectedDictionaries.join(','),
            count: questionCount.toString()
        })

        router.push(`/quiz/play?${params}`)
    }

    if (loading) {
        return <div className={styles.container}>Chargement...</div>
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.headerIcon}>
                    <Trophy size={48} />
                </div>
                <h1 className={styles.title}>Quiz de vocabulaire</h1>
                <p className={styles.subtitle}>
                    Testez vos connaissances avec un quiz interactif
                </p>
            </div>

            {dictionaries.length === 0 ? (
                <Card className={styles.emptyState}>
                    <h2>Aucun dictionnaire disponible</h2>
                    <p className={styles.emptyText}>
                        Créez un dictionnaire et ajoutez des mots pour commencer
                    </p>
                </Card>
            ) : (
                <div className={styles.content}>
                    <Card className={styles.section}>
                        <h2 className={styles.sectionTitle}>Sélectionnez les dictionnaires</h2>
                        <div className={styles.dictionariesList}>
                            {dictionaries.map((dict) => (
                                <label key={dict.id} className={styles.checkboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={selectedDictionaries.includes(dict.id)}
                                        onChange={() => toggleDictionary(dict.id)}
                                        className={styles.checkbox}
                                    />
                                    <span className={styles.checkboxText}>
                                        {dict.name}
                                        <span className={styles.wordCount}>
                                            ({dict._count.words} mots)
                                        </span>
                                    </span>
                                </label>
                            ))}
                        </div>
                    </Card>

                    <Card className={styles.section}>
                        <h2 className={styles.sectionTitle}>Nombre de questions</h2>
                        <div className={styles.questionCountButtons}>
                            {[5, 10, 15, 20].map((count) => (
                                <button
                                    key={count}
                                    onClick={() => setQuestionCount(count)}
                                    className={`${styles.countButton} ${questionCount === count ? styles.active : ''}`}
                                >
                                    {count}
                                </button>
                            ))}
                        </div>
                    </Card>

                    <Button
                        size="lg"
                        onClick={handleStartQuiz}
                        disabled={selectedDictionaries.length === 0}
                        className={styles.startButton}
                    >
                        <Play size={24} />
                        Commencer le quiz
                    </Button>
                </div>
            )}
        </div>
    )
}
