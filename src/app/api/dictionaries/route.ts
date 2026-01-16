import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
    try {
        const session = await auth()

        if (!session?.user?.id) {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }

        const dictionaries = await prisma.dictionary.findMany({
            where: {
                userId: session.user.id
            },
            include: {
                _count: {
                    select: { words: true }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        })

        return NextResponse.json(dictionaries)
    } catch (error) {
        console.error("Error fetching dictionaries:", error)
        return NextResponse.json(
            { error: "Erreur lors de la récupération des dictionnaires" },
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

        const { name, description } = await req.json()

        if (!name) {
            return NextResponse.json(
                { error: "Le nom est requis" },
                { status: 400 }
            )
        }

        const dictionary = await prisma.dictionary.create({
            data: {
                name,
                description,
                userId: session.user.id
            },
            include: {
                _count: {
                    select: { words: true }
                }
            }
        })

        return NextResponse.json(dictionary, { status: 201 })
    } catch (error) {
        console.error("Error creating dictionary:", error)
        return NextResponse.json(
            { error: "Erreur lors de la création du dictionnaire" },
            { status: 500 }
        )
    }
}
