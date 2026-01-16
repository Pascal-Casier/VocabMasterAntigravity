import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import * as XLSX from 'xlsx'

export async function POST(req: NextRequest) {
    try {
        const session = await auth()

        if (!session?.user?.id) {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
        }

        const formData = await req.formData()
        const file = formData.get('file') as File
        const dictionaryId = formData.get('dictionaryId') as string

        if (!file || !dictionaryId) {
            return NextResponse.json(
                { error: "Fichier et dictionnaire requis" },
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

        // Read file
        const arrayBuffer = await file.arrayBuffer()
        const buffer = Buffer.from(arrayBuffer)

        // Parse Excel/CSV
        const workbook = XLSX.read(buffer, { type: 'buffer' })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const data = XLSX.utils.sheet_to_json(worksheet)

        // Get existing words to detect duplicates
        const existingWords = await prisma.word.findMany({
            where: { dictionaryId },
            select: { frenchWord: true }
        })

        const existingWordSet = new Set(existingWords.map(w => w.frenchWord.toLowerCase()))

        // Parse and validate words
        const parsedWords = data.map((row: any, index: number) => {
            const frenchWord = row.mot_francais || row['Mot français'] || row.mot || ''
            const translation = row.traduction_ou_definition || row.traduction || row.definition || ''
            const note = row.note || ''

            const isDuplicate = existingWordSet.has(frenchWord.toLowerCase())

            return {
                index,
                frenchWord: frenchWord.trim(),
                translation: translation.trim(),
                note: note.trim(),
                isDuplicate,
                isValid: frenchWord.trim() !== '' && translation.trim() !== ''
            }
        })

        return NextResponse.json({
            words: parsedWords,
            total: parsedWords.length,
            valid: parsedWords.filter(w => w.isValid).length,
            duplicates: parsedWords.filter(w => w.isDuplicate).length
        })
    } catch (error) {
        console.error("Error previewing import:", error)
        return NextResponse.json(
            { error: "Erreur lors de l'aperçu de l'importation" },
            { status: 500 }
        )
    }
}
