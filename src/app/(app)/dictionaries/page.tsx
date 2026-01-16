'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Plus, Library, Trash2, Edit2 } from 'lucide-react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import styles from './dictionaries.module.css'

interface Dictionary {
    id: string
    name: string
    description: string | null
    _count: { words: number }
}

export default function DictionariesPage() {
    const [dictionaries, setDictionaries] = useState<Dictionary[]>([])
    const [loading, setLoading] = useState(true)
    const [modalOpen, setModalOpen] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')

    useEffect(() => {
        fetchDictionaries()
    }, [])

    const fetchDictionaries = async () => {
        try {
            const res = await fetch('/api/dictionaries')
            const data = await res.json()
            setDictionaries(data)
        } catch (error) {
            console.error('Error fetching dictionaries:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        try {
            const url = editingId ? `/api/dictionaries/${editingId}` : '/api/dictionaries'
            const method = editingId ? 'PUT' : 'POST'

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, description })
            })

            if (res.ok) {
                await fetchDictionaries()
                handleCloseModal()
            }
        } catch (error) {
            console.error('Error saving dictionary:', error)
        }
    }

    const handleDelete = async (e: React.MouseEvent, id: string) => {
        e.preventDefault()
        e.stopPropagation()
        if (!confirm('Êtes-vous sûr de vouloir supprimer ce dictionnaire ?')) return

        try {
            await fetch(`/api/dictionaries/${id}`, { method: 'DELETE' })
            await fetchDictionaries()
        } catch (error) {
            console.error('Error deleting dictionary:', error)
        }
    }

    const handleOpenModal = (e: React.MouseEvent | null, dict?: Dictionary) => {
        if (e) {
            e.preventDefault()
            e.stopPropagation()
        }
        if (dict) {
            setEditingId(dict.id)
            setName(dict.name)
            setDescription(dict.description || '')
        } else {
            setEditingId(null)
            setName('')
            setDescription('')
        }
        setModalOpen(true)
    }

    const handleCloseModal = () => {
        setModalOpen(false)
        setEditingId(null)
        setName('')
        setDescription('')
    }

    if (loading) {
        return <div className={styles.container}>Chargement...</div>
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Mes dictionnaires</h1>
                    <p className={styles.subtitle}>Gérez vos collections de vocabulaire</p>
                </div>
                <Button onClick={(e) => handleOpenModal(e)}>
                    <Plus size={20} />
                    Nouveau dictionnaire
                </Button>
            </div>

            {dictionaries.length === 0 ? (
                <Card className={styles.emptyState}>
                    <Library size={64} className={styles.emptyIcon} />
                    <h2>Aucun dictionnaire</h2>
                    <p className={styles.emptyText}>
                        Créez votre premier dictionnaire pour commencer à apprendre
                    </p>
                    <Button onClick={(e) => handleOpenModal(e)}>
                        <Plus size={20} />
                        Créer un dictionnaire
                    </Button>
                </Card>
            ) : (
                <div className={styles.grid}>
                    {dictionaries.map((dict) => (
                        <Card key={dict.id} className={styles.dictionaryCard}>
                            <div className={styles.cardHeader}>
                                <div className={styles.cardIcon}>
                                    <Library size={24} />
                                </div>
                                <div className={styles.cardActions}>
                                    <button
                                        onClick={(e) => handleOpenModal(e, dict)}
                                        className={styles.iconButton}
                                    >
                                        <Edit2 size={18} />
                                    </button>
                                    <button
                                        onClick={(e) => handleDelete(e, dict.id)}
                                        className={styles.iconButton}
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>

                            <Link href={`/dictionaries/${dict.id}`} className={styles.cardContent}>
                                <h3 className={styles.cardTitle}>{dict.name}</h3>
                                {dict.description && (
                                    <p className={styles.cardDescription}>{dict.description}</p>
                                )}
                                <div className={styles.cardFooter}>
                                    <span className={styles.wordCount}>
                                        {dict._count.words} mot{dict._count.words !== 1 ? 's' : ''}
                                    </span>
                                </div>
                            </Link>
                        </Card>
                    ))}
                </div>
            )}

            <Modal
                isOpen={modalOpen}
                onClose={handleCloseModal}
                title={editingId ? 'Modifier le dictionnaire' : 'Nouveau dictionnaire'}
                footer={
                    <>
                        <Button variant="secondary" onClick={handleCloseModal}>
                            Annuler
                        </Button>
                        <Button onClick={handleSubmit}>
                            {editingId ? 'Modifier' : 'Créer'}
                        </Button>
                    </>
                }
            >
                <form onSubmit={handleSubmit} className={styles.form}>
                    <Input
                        label="Nom"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ex: Vocabulaire quotidien"
                        required
                    />
                    <Input
                        label="Description (optionnel)"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Ex: Mots utilisés tous les jours"
                    />
                </form>
            </Modal>
        </div>
    )
}
