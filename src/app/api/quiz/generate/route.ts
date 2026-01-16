import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

interface QuizQuestion {
    wordId: string
    frenchWord: string
    correctAnswer: string
    options: string[]
}

export async function POST(req: NextRequest) {
    try {
        const session = await auth()

        if (!session?.user?.id) {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }

        const { dictionaryIds, questionCount } = await req.json()

        if (!dictionaryIds || !Array.isArray(dictionaryIds) || dictionaryIds.length === 0) {
            return NextResponse.json(
                { error: "Au moins un dictionnaire doit être sélectionné" },
                { status: 400 }
            )
        }

        // Verify dictionary ownership
        const dictionaries = await prisma.dictionary.findMany({
            where: {
                id: { in: dictionaryIds },
                userId: session.user.id
            }
        })

        if (dictionaries.length !== dictionaryIds.length) {
            return NextResponse.json(
                { error: "Certains dictionnaires n'ont pas été trouvés" },
                { status: 404 }
            )
        }

        // Get all words from selected dictionaries
        const allWords = await prisma.word.findMany({
            where: {
                dictionaryId: { in: dictionaryIds }
            }
        })

        if (allWords.length === 0) {
            return NextResponse.json(
                { error: "Aucun mot trouvé dans les dictionnaires sélectionnés" },
                { status: 400 }
            )
        }

        // Prioritize words with lower mastery levels
        const sortedWords = allWords.sort((a, b) => {
            if (a.masteryLevel !== b.masteryLevel) {
                return a.masteryLevel - b.masteryLevel
            }
            return Math.random() - 0.5
        })

        // Select words for quiz
        const count = Math.min(questionCount || 10, sortedWords.length)
        const selectedWords = sortedWords.slice(0, count)

        // Generate questions with multiple choice options
        const questions: QuizQuestion[] = selectedWords.map(word => {
            // Get 3 random wrong answers from other words
            const wrongAnswers = allWords
                .filter(w => w.id !== word.id)
                .sort(() => Math.random() - 0.5)
                .slice(0, 3)
                .map(w => w.translation)

            // Combine and shuffle options
            const options = [word.translation, ...wrongAnswers]
                .sort(() => Math.random() - 0.5)

            return {
                wordId: word.id,
                frenchWord: word.frenchWord,
                correctAnswer: word.translation,
                options
            }
        })

        return NextResponse.json({ questions })
    } catch (error) {
        console.error("Error generating quiz:", error)
        return NextResponse.json(
            { error: "Erreur lors de la génération du quiz" },
            { status: 500 }
        )
    }
}
