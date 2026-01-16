import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
    try {
        const session = await auth()

        if (!session?.user?.id) {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }

        const { searchParams } = new URL(req.url)
        const dictionaryId = searchParams.get('dictionaryId')

        if (!dictionaryId) {
            return NextResponse.json(
                { error: "ID du dictionnaire requis" },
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

        const words = await prisma.word.findMany({
            where: {
                dictionaryId
            },
            orderBy: {
                createdAt: 'desc'
            }
        })

        return NextResponse.json(words)
    } catch (error) {
        console.error("Error fetching words:", error)
        return NextResponse.json(
            { error: "Erreur lors de la récupération des mots" },
            { status: 500 }
        )
    }
}

export async function POST(req: NextRequest) {
    try {
        const session = await auth()

        if (!session?.user?.id) {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }

        const { frenchWord, translation, note, dictionaryId } = await req.json()

        if (!frenchWord || !translation || !dictionaryId) {
            return NextResponse.json(
                { error: "Mot français, traduction et dictionnaire requis" },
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

        const word = await prisma.word.create({
            data: {
                frenchWord,
                translation,
                note,
                dictionaryId
            }
        })

        return NextResponse.json(word, { status: 201 })
    } catch (error) {
        console.error("Error creating word:", error)
        return NextResponse.json(
            { error: "Erreur lors de la création du mot" },
            { status: 500 }
        )
    }
}
