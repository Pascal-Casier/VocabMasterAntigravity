import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { calculateMasteryLevel } from "@/lib/mastery"

export async function POST(req: NextRequest) {
    try {
        const session = await auth()

        if (!session?.user?.id) {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }

        const { answers } = await req.json()

        if (!answers || !Array.isArray(answers)) {
            return NextResponse.json(
                { error: "Réponses invalides" },
                { status: 400 }
            )
        }

        // Process each answer
        const results = await Promise.all(
            answers.map(async (answer: { wordId: string; isCorrect: boolean }) => {
                // Verify word ownership
                const word = await prisma.word.findFirst({
                    where: {
                        id: answer.wordId,
                        dictionary: {
                            userId: session.user.id
                        }
                    }
                })

                if (!word) {
                    return null
                }

                // Update statistics
                const newCorrectAnswers = word.correctAnswers + (answer.isCorrect ? 1 : 0)
                const newTotalAttempts = word.totalAttempts + 1
                const newMasteryLevel = calculateMasteryLevel(newCorrectAnswers, newTotalAttempts)

                const updatedWord = await prisma.word.update({
                    where: { id: answer.wordId },
                    data: {
                        correctAnswers: newCorrectAnswers,
                        totalAttempts: newTotalAttempts,
                        masteryLevel: newMasteryLevel
                    }
                })

                return {
                    wordId: updatedWord.id,
                    frenchWord: updatedWord.frenchWord,
                    previousMastery: word.masteryLevel,
                    newMastery: updatedWord.masteryLevel,
                    isCorrect: answer.isCorrect
                }
            })
        )

        const validResults = results.filter(r => r !== null)

        return NextResponse.json({
            results: validResults,
            totalQuestions: validResults.length,
            correctCount: validResults.filter(r => r.isCorrect).length
        })
    } catch (error) {
        console.error("Error submitting quiz:", error)
        return NextResponse.json(
            { error: "Erreur lors de la soumission du quiz" },
            { status: 500 }
        )
    }
}
