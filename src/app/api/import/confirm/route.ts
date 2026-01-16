import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(req: NextRequest) {
    try {
        const session = await auth()

        if (!session?.user?.id) {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }

        const { dictionaryId, words, duplicateAction } = await req.json()

        if (!dictionaryId || !words || !Array.isArray(words)) {
            return NextResponse.json(
                { error: "Données invalides" },
                { status: 400 }
            )
        }

        // Verify dictionary ownership
        const dictionary = await prisma.dictionary.findFirst({
            where: {
                id: dictionaryId,
                userId: session.user.id
            }
        })

        if (!dictionary) {
            return NextResponse.json(
                { error: "Dictionnaire non trouvé" },
                { status: 404 }
            )
        }

        let imported = 0
        let skipped = 0

        for (const word of words) {
            if (!word.frenchWord || !word.translation) {
                skipped++
                continue
            }

            // Check for duplicates
            const existing = await prisma.word.findFirst({
                where: {
                    dictionaryId,
                    frenchWord: {
                        equals: word.frenchWord,
                        mode: 'insensitive'
                    }
                }
            })

            if (existing) {
                if (duplicateAction === 'skip') {
                    skipped++
                    continue
                } else if (duplicateAction === 'replace') {
                    await prisma.word.update({
                        where: { id: existing.id },
                        data: {
                            translation: word.translation,
                            note: word.note || existing.note
                        }
                    })
                    imported++
                } else if (duplicateAction === 'merge') {
                    await prisma.word.update({
                        where: { id: existing.id },
                        data: {
                            note: word.note ? `${existing.note || ''}\n${word.note}`.trim() : existing.note
                        }
                    })
                    imported++
                }
            } else {
                await prisma.word.create({
                    data: {
                        frenchWord: word.frenchWord,
                        translation: word.translation,
                        note: word.note || null,
                        dictionaryId
                    }
                })
                imported++
            }
        }

        return NextResponse.json({
            success: true,
            imported,
            skipped
        })
    } catch (error) {
        console.error("Error confirming import:", error)
        return NextResponse.json(
            { error: "Erreur lors de l'importation" },
            { status: 500 }
        )
    }
}
