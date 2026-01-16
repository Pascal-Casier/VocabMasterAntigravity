import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Library, BookOpen, Trophy, TrendingUp, Plus } from 'lucide-react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import styles from './dashboard.module.css'

export default async function DashboardPage() {
    const session = await auth()

    if (!session?.user?.id) {
        return null
    }

    // Fetch statistics
    const dictionaries = await prisma.dictionary.findMany({
        where: { userId: session.user.id },
        include: {
            _count: { select: { words: true } }
        }
    })

    const totalWords = await prisma.word.count({
        where: {
            dictionary: { userId: session.user.id }
        }
    })

    const words = await prisma.word.findMany({
        where: {
            dictionary: { userId: session.user.id }
        }
    })

    const averageMastery = words.length > 0
        ? (words.reduce((sum, word) => sum + word.masteryLevel, 0) / words.length).toFixed(1)
        : '0'

    const masteryDistribution = [1, 2, 3, 4, 5].map(level => ({
        level,
        count: words.filter(w => w.masteryLevel === level).length
    }))

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Tableau de bord</h1>
                    <p className={styles.subtitle}>
                        Bienvenue, {session.user.email}
                    </p>
                </div>
                <div className={styles.actions}>
                    <Link href="/dictionaries">
                        <Button>
                            <Plus size={20} />
                            Nouveau dictionnaire
                        </Button>
                    </Link>
                </div>
            </div>

            <div className={styles.statsGrid}>
                <Card className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)' }}>
                        <Library size={24} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Dictionnaires</p>
                        <p className={styles.statValue}>{dictionaries.length}</p>
                    </div>
                </Card>

                <Card className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)' }}>
                        <BookOpen size={24} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Mots</p>
                        <p className={styles.statValue}>{totalWords}</p>
                    </div>
                </Card>

                <Card className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #10b981 0%, #14b8a6 100%)' }}>
                        <TrendingUp size={24} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Maîtrise moyenne</p>
                        <p className={styles.statValue}>{averageMastery}/5</p>
                    </div>
                </Card>

                <Card className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #f97316 100%)' }}>
                        <Trophy size={24} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Mots maîtrisés</p>
                        <p className={styles.statValue}>{words.filter(w => w.masteryLevel === 5).length}</p>
                    </div>
                </Card>
            </div>

            <div className={styles.grid}>
                <Card className={styles.chartCard}>
                    <h2 className={styles.cardTitle}>Distribution de la maîtrise</h2>
                    <div className={styles.chart}>
                        {masteryDistribution.map(({ level, count }) => {
                            const percentage = totalWords > 0 ? (count / totalWords) * 100 : 0
                            const colors = ['#ef4444', '#f97316', '#eab308', '#84cc16', '#10b981']

                            return (
                                <div key={level} className={styles.chartBar}>
                                    <div className={styles.barLabel}>{level} ⭐</div>
                                    <div className={styles.barContainer}>
                                        <div
                                            className={styles.barFill}
                                            style={{
                                                width: `${percentage}%`,
                                                background: colors[level - 1]
                                            }}
                                        />
                                    </div>
                                    <div className={styles.barValue}>{count}</div>
                                </div>
                            )
                        })}
                    </div>
                </Card>

                <Card className={styles.dictionariesCard}>
                    <div className={styles.cardHeader}>
                        <h2 className={styles.cardTitle}>Vos dictionnaires</h2>
                        <Link href="/dictionaries">
                            <Button variant="ghost" size="sm">Voir tout</Button>
                        </Link>
                    </div>
                    <div className={styles.dictionariesList}>
                        {dictionaries.length === 0 ? (
                            <div className={styles.emptyState}>
                                <Library size={48} className={styles.emptyIcon} />
                                <p className={styles.emptyText}>Aucun dictionnaire</p>
                                <Link href="/dictionaries">
                                    <Button size="sm">
                                        <Plus size={16} />
                                        Créer un dictionnaire
                                    </Button>
                                </Link>
                            </div>
                        ) : (
                            dictionaries.slice(0, 5).map((dict) => (
                                <Link key={dict.id} href={`/dictionaries/${dict.id}`} className={styles.dictionaryItem}>
                                    <div>
                                        <p className={styles.dictionaryName}>{dict.name}</p>
                                        {dict.description && (
                                            <p className={styles.dictionaryDesc}>{dict.description}</p>
                                        )}
                                    </div>
                                    <div className={styles.dictionaryCount}>
                                        {dict._count.words} mots
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                </Card>
            </div>

            {totalWords > 0 && (
                <Card className={styles.quizCard}>
                    <div className={styles.quizContent}>
                        <div>
                            <h2 className={styles.cardTitle}>Prêt à vous entraîner ?</h2>
                            <p className={styles.quizText}>
                                Testez vos connaissances avec un quiz interactif
                            </p>
                        </div>
                        <Link href="/quiz">
                            <Button size="lg">
                                <Trophy size={20} />
                                Commencer un quiz
                            </Button>
                        </Link>
                    </div>
                </Card>
            )}
        </div>
    )
}
