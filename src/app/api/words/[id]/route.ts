import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await auth()

        if (!session?.user?.id) {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }

        const word = await prisma.word.findFirst({
            where: {
                id: params.id,
                dictionary: {
                    userId: session.user.id
                }
            }
        })

        if (!word) {
            return NextResponse.json(
                { error: "Mot non trouvé" },
                { status: 404 }
            )
        }

        return NextResponse.json(word)
    } catch (error) {
        console.error("Error fetching word:", error)
        return NextResponse.json(
            { error: "Erreur lors de la récupération du mot" },
            { status: 500 }
        )
    }
}

export async function PUT(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await auth()

        if (!session?.user?.id) {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }

        const { frenchWord, translation, note } = await req.json()

        // Verify ownership
        const existing = await prisma.word.findFirst({
            where: {
                id: params.id,
                dictionary: {
                    userId: session.user.id
                }
            }
        })

        if (!existing) {
            return NextResponse.json(
                { error: "Mot non trouvé" },
                { status: 404 }
            )
        }

        const word = await prisma.word.update({
            where: { id: params.id },
            data: { frenchWord, translation, note }
        })

        return NextResponse.json(word)
    } catch (error) {
        console.error("Error updating word:", error)
        return NextResponse.json(
            { error: "Erreur lors de la mise à jour du mot" },
            { status: 500 }
        )
    }
}

export async function DELETE(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await auth()

        if (!session?.user?.id) {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }

        // Verify ownership
        const existing = await prisma.word.findFirst({
            where: {
                id: params.id,
                dictionary: {
                    userId: session.user.id
                }
            }
        })

        if (!existing) {
            return NextResponse.json(
                { error: "Mot non trouvé" },
                { status: 404 }
            )
        }

        await prisma.word.delete({
            where: { id: params.id }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error deleting word:", error)
        return NextResponse.json(
            { error: "Erreur lors de la suppression du mot" },
            { status: 500 }
        )
    }
}
