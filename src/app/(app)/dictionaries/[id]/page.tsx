'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Plus, Edit2, Trash2, Upload, Star } from 'lucide-react'
import Link from 'next/link'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import MasteryStars from '@/components/ui/MasteryStars'
import styles from './dictionary-detail.module.css'

interface Word {
    id: string
    frenchWord: string
    translation: string
    note: string | null
    masteryLevel: number
    correctAnswers: number
    totalAttempts: number
}

interface Dictionary {
    id: string
    name: string
    description: string | null
}

export default function DictionaryDetailPage() {
    const params = useParams()
    const router = useRouter()
    const dictionaryId = params.id as string

    const [dictionary, setDictionary] = useState<Dictionary | null>(null)
    const [words, setWords] = useState<Word[]>([])
    const [loading, setLoading] = useState(true)
    const [modalOpen, setModalOpen] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)
    const [frenchWord, setFrenchWord] = useState('')
    const [translation, setTranslation] = useState('')
    const [note, setNote] = useState('')

    useEffect(() => {
        fetchDictionary()
        fetchWords()
    }, [dictionaryId])

    const fetchDictionary = async () => {
        try {
            const res = await fetch(`/api/dictionaries/${dictionaryId}`)
            const data = await res.json()
            setDictionary(data)
        } catch (error) {
            console.error('Error fetching dictionary:', error)
        }
    }

    const fetchWords = async () => {
        try {
            const res = await fetch(`/api/words?dictionaryId=${dictionaryId}`)
            const data = await res.json()
            setWords(data)
        } catch (error) {
            console.error('Error fetching words:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        try {
            const url = editingId ? `/api/words/${editingId}` : '/api/words'
            const method = editingId ? 'PUT' : 'POST'

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    frenchWord,
                    translation,
                    note: note || null,
                    dictionaryId
                })
            })

            if (res.ok) {
                await fetchWords()
                handleCloseModal()
            }
        } catch (error) {
            console.error('Error saving word:', error)
        }
    }

    const handleDelete = async (e: React.MouseEvent, id: string) => {
        e.preventDefault()
        e.stopPropagation()
        if (!confirm('Êtes-vous sûr de vouloir supprimer ce mot ?')) return

        try {
            await fetch(`/api/words/${id}`, { method: 'DELETE' })
            await fetchWords()
        } catch (error) {
            console.error('Error deleting word:', error)
        }
    }

    const handleOpenModal = (e: React.MouseEvent | null, word?: Word) => {
        if (e) {
            e.preventDefault()
            e.stopPropagation()
        }
        if (word) {
            setEditingId(word.id)
            setFrenchWord(word.frenchWord)
            setTranslation(word.translation)
            setNote(word.note || '')
        } else {
            setEditingId(null)
            setFrenchWord('')
            setTranslation('')
            setNote('')
        }
        setModalOpen(true)
    }

    const handleCloseModal = () => {
        setModalOpen(false)
        setEditingId(null)
        setFrenchWord('')
        setTranslation('')
        setNote('')
    }

    if (loading || !dictionary) {
        return <div className={styles.container}>Chargement...</div>
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <Link href="/dictionaries" className={styles.backLink}>
                        <ArrowLeft size={20} />
                        Retour aux dictionnaires
                    </Link>
                    <h1 className={styles.title}>{dictionary.name}</h1>
                    {dictionary.description && (
                        <p className={styles.subtitle}>{dictionary.description}</p>
                    )}
                </div>
                <div className={styles.actions}>
                    <Button onClick={(e) => handleOpenModal(e)}>
                        <Plus size={20} />
                        Ajouter un mot
                    </Button>
                </div>
            </div>

            {words.length === 0 ? (
                <Card className={styles.emptyState}>
                    <h2>Aucun mot</h2>
                    <p className={styles.emptyText}>
                        Ajoutez votre premier mot pour commencer à apprendre
                    </p>
                    <Button onClick={(e) => handleOpenModal(e)}>
                        <Plus size={20} />
                        Ajouter un mot
                    </Button>
                </Card>
            ) : (
                <div className={styles.wordsGrid}>
                    {words.map((word) => (
                        <Card key={word.id} className={styles.wordCard}>
                            <div className={styles.wordHeader}>
                                <h3 className={styles.frenchWord}>{word.frenchWord}</h3>
                                <div className={styles.wordActions}>
                                    <button
                                        onClick={(e) => handleOpenModal(e, word)}
                                        className={styles.iconButton}
                                    >
                                        <Edit2 size={16} />
                                    </button>
                                    <button
                                        onClick={(e) => handleDelete(e, word.id)}
                                        className={styles.iconButton}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>

                            <p className={styles.translation}>{word.translation}</p>

                            {word.note && (
                                <p className={styles.note}>{word.note}</p>
                            )}

                            <div className={styles.wordFooter}>
                                <MasteryStars level={word.masteryLevel} size="sm" />
                                {word.totalAttempts > 0 && (
                                    <span className={styles.stats}>
                                        {word.correctAnswers}/{word.totalAttempts}
                                    </span>
                                )}
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            <Modal
                isOpen={modalOpen}
                onClose={handleCloseModal}
                title={editingId ? 'Modifier le mot' : 'Nouveau mot'}
                footer={
                    <>
                        <Button variant="secondary" onClick={handleCloseModal}>
                            Annuler
                        </Button>
                        <Button onClick={handleSubmit}>
                            {editingId ? 'Modifier' : 'Ajouter'}
                        </Button>
                    </>
                }
            >
                <form onSubmit={handleSubmit} className={styles.form}>
                    <Input
                        label="Mot français"
                        value={frenchWord}
                        onChange={(e) => setFrenchWord(e.target.value)}
                        placeholder="Ex: Bonjour"
                        required
                    />
                    <Input
                        label="Traduction / Définition"
                        value={translation}
                        onChange={(e) => setTranslation(e.target.value)}
                        placeholder="Ex: Hello"
                        required
                    />
                    <Input
                        label="Note personnelle (optionnel)"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Ex: Utilisé pour saluer"
                    />
                </form>
            </Modal>
        </div>
    )
}
