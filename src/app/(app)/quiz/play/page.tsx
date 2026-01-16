'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Trophy, Check, X } from 'lucide-react'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import styles from './play.module.css'

interface QuizQuestion {
    wordId: string
    frenchWord: string
    correctAnswer: string
    options: string[]
}

export default function QuizPlayPage() {
    const router = useRouter()
    const searchParams = useSearchParams()

    const [questions, setQuestions] = useState<QuizQuestion[]>([])
    const [currentIndex, setCurrentIndex] = useState(0)
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
    const [showFeedback, setShowFeedback] = useState(false)
    const [answers, setAnswers] = useState<{ wordId: string; isCorrect: boolean }[]>([])
    const [loading, setLoading] = useState(true)
    const [finished, setFinished] = useState(false)
    const [score, setScore] = useState(0)

    useEffect(() => {
        generateQuiz()
    }, [])

    const generateQuiz = async () => {
        try {
            const dictionaries = searchParams.get('dictionaries')?.split(',') || []
            const count = parseInt(searchParams.get('count') || '10')

            const res = await fetch('/api/quiz/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ dictionaryIds: dictionaries, questionCount: count })
            })

            const data = await res.json()
            setQuestions(data.questions)
        } catch (error) {
            console.error('Error generating quiz:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleAnswer = (answer: string) => {
        if (showFeedback) return

        setSelectedAnswer(answer)
        setShowFeedback(true)

        const currentQuestion = questions[currentIndex]
        const isCorrect = answer === currentQuestion.correctAnswer

        setAnswers([...answers, { wordId: currentQuestion.wordId, isCorrect }])
        if (isCorrect) setScore(score + 1)
    }

    const handleNext = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(currentIndex + 1)
            setSelectedAnswer(null)
            setShowFeedback(false)
        } else {
            finishQuiz()
        }
    }

    const finishQuiz = async () => {
        try {
            await fetch('/api/quiz/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ answers })
            })
            setFinished(true)
        } catch (error) {
            console.error('Error submitting quiz:', error)
        }
    }

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loading}>Génération du quiz...</div>
            </div>
        )
    }

    if (questions.length === 0) {
        return (
            <div className={styles.container}>
                <Card className={styles.emptyState}>
                    <h2>Pas assez de mots</h2>
                    <p>Ajoutez plus de mots à vos dictionnaires pour générer un quiz</p>
                    <Button onClick={() => router.push('/dictionaries')}>
                        Retour aux dictionnaires
                    </Button>
                </Card>
            </div>
        )
    }

    if (finished) {
        const percentage = Math.round((score / questions.length) * 100)

        return (
            <div className={styles.container}>
                <Card className={styles.resultsCard}>
                    <div className={styles.resultsIcon}>
                        <Trophy size={64} />
                    </div>
                    <h1 className={styles.resultsTitle}>Quiz terminé !</h1>
                    <div className={styles.scoreDisplay}>
                        <div className={styles.scoreCircle}>
                            <span className={styles.scorePercentage}>{percentage}%</span>
                        </div>
                        <p className={styles.scoreText}>
                            {score} / {questions.length} réponses correctes
                        </p>
                    </div>
                    <div className={styles.resultsActions}>
                        <Button onClick={() => router.push('/quiz')}>
                            Nouveau quiz
                        </Button>
                        <Button variant="secondary" onClick={() => router.push('/dashboard')}>
                            Tableau de bord
                        </Button>
                    </div>
                </Card>
            </div>
        )
    }

    const currentQuestion = questions[currentIndex]
    const progress = ((currentIndex + 1) / questions.length) * 100

    return (
        <div className={styles.container}>
            <div className={styles.progressBar}>
                <div className={styles.progressFill} style={{ width: `${progress}%` }} />
            </div>

            <div className={styles.quizContent}>
                <div className={styles.questionNumber}>
                    Question {currentIndex + 1} / {questions.length}
                </div>

                <Card className={styles.questionCard}>
                    <h2 className={styles.question}>{currentQuestion.frenchWord}</h2>
                </Card>

                <div className={styles.optionsGrid}>
                    {currentQuestion.options.map((option, index) => {
                        const isSelected = selectedAnswer === option
                        const isCorrect = option === currentQuestion.correctAnswer
                        const showCorrect = showFeedback && isCorrect
                        const showWrong = showFeedback && isSelected && !isCorrect

                        const colors = [
                            'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                            'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                            'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                            'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        ]

                        return (
                            <button
                                key={index}
                                onClick={() => handleAnswer(option)}
                                disabled={showFeedback}
                                className={`${styles.optionButton} ${showCorrect ? styles.correct : ''} ${showWrong ? styles.wrong : ''}`}
                                style={{ background: !showFeedback ? colors[index] : undefined }}
                            >
                                <span className={styles.optionText}>{option}</span>
                                {showCorrect && <Check size={32} className={styles.icon} />}
                                {showWrong && <X size={32} className={styles.icon} />}
                            </button>
                        )
                    })}
                </div>

                {showFeedback && (
                    <Button size="lg" onClick={handleNext} className={styles.nextButton}>
                        {currentIndex < questions.length - 1 ? 'Question suivante' : 'Voir les résultats'}
                    </Button>
                )}
            </div>
        </div>
    )
}
