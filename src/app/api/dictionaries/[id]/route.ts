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

        const dictionary = await prisma.dictionary.findFirst({
            where: {
                id: params.id,
                userId: session.user.id
            },
            include: {
                _count: {
                    select: { words: true }
                }
            }
        })

        if (!dictionary) {
            return NextResponse.json(
                { error: "Dictionnaire non trouvé" },
                { status: 404 }
            )
        }

        return NextResponse.json(dictionary)
    } catch (error) {
        console.error("Error fetching dictionary:", error)
        return NextResponse.json(
            { error: "Erreur lors de la récupération du dictionnaire" },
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

        const { name, description } = await req.json()

        // Verify ownership
        const existing = await prisma.dictionary.findFirst({
            where: {
                id: params.id,
                userId: session.user.id
            }
        })

        if (!existing) {
            return NextResponse.json(
                { error: "Dictionnaire non trouvé" },
                { status: 404 }
            )
        }

        const dictionary = await prisma.dictionary.update({
            where: { id: params.id },
            data: { name, description },
            include: {
                _count: {
                    select: { words: true }
                }
            }
        })

        return NextResponse.json(dictionary)
    } catch (error) {
        console.error("Error updating dictionary:", error)
        return NextResponse.json(
            { error: "Erreur lors de la mise à jour du dictionnaire" },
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
        const existing = await prisma.dictionary.findFirst({
            where: {
                id: params.id,
                userId: session.user.id
            }
        })

        if (!existing) {
            return NextResponse.json(
                { error: "Dictionnaire non trouvé" },
                { status: 404 }
            )
        }

        await prisma.dictionary.delete({
            where: { id: params.id }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error deleting dictionary:", error)
        return NextResponse.json(
            { error: "Erreur lors de la suppression du dictionnaire" },
            { status: 500 }
        )
    }
}
