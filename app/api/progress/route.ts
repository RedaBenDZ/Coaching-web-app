import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const progressSchema = z.object({
  weight: z.number().positive().optional(),
  photoUrls: z.array(z.string()).optional(),
  energyLevel: z.number().min(1).max(10).optional(),
  mood: z.string().optional(),
  adherenceNotes: z.string().optional(),
})

// POST /api/progress - Create a new progress entry
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'CLIENT') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const client = await prisma.client.findUnique({
      where: { userId: session.user.id },
    })

    if (!client) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 })
    }

    const body = await request.json()
    const validatedData = progressSchema.parse(body)

    const entry = await prisma.progressEntry.create({
      data: {
        ...validatedData,
        photoUrls: validatedData.photoUrls || [],
        clientId: client.id,
      },
    })

    // Update client's current weight if provided
    if (validatedData.weight) {
      await prisma.client.update({
        where: { id: client.id },
        data: { currentWeight: validatedData.weight },
      })
    }

    return NextResponse.json({ success: true, data: entry })
  } catch (error: any) {
    console.error('Error creating progress entry:', error)

    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid input data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// GET /api/progress?clientId=xxx - Get progress entries for a client
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const clientId = searchParams.get('clientId')

    let targetClientId: string

    if (session.user.role === 'CLIENT') {
      // Clients can only view their own progress
      const client = await prisma.client.findUnique({
        where: { userId: session.user.id },
      })

      if (!client) {
        return NextResponse.json({ error: 'Client not found' }, { status: 404 })
      }

      targetClientId = client.id
    } else if (session.user.role === 'COACH') {
      // Coaches can view their clients' progress
      if (!clientId) {
        return NextResponse.json({ error: 'Client ID required' }, { status: 400 })
      }

      const coach = await prisma.coach.findUnique({
        where: { userId: session.user.id },
      })

      if (!coach) {
        return NextResponse.json({ error: 'Coach not found' }, { status: 404 })
      }

      // Verify client belongs to this coach
      const client = await prisma.client.findFirst({
        where: {
          id: clientId,
          coachId: coach.id,
        },
      })

      if (!client) {
        return NextResponse.json({ error: 'Client not found' }, { status: 404 })
      }

      targetClientId = clientId
    } else {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const entries = await prisma.progressEntry.findMany({
      where: { clientId: targetClientId },
      orderBy: { date: 'desc' },
    })

    return NextResponse.json({ success: true, data: entries })
  } catch (error) {
    console.error('Error fetching progress entries:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
