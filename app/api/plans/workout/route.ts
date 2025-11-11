import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { DifficultyLevel } from '@prisma/client'

const workoutPlanSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']),
  durationWeeks: z.number().positive(),
  workouts: z.array(z.any()),
})

// GET /api/plans/workout - Get all workout plans for coach
export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'COACH') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const coach = await prisma.coach.findUnique({
      where: { userId: session.user.id },
    })

    if (!coach) {
      return NextResponse.json({ error: 'Coach not found' }, { status: 404 })
    }

    const plans = await prisma.workoutPlan.findMany({
      where: { coachId: coach.id },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ success: true, data: plans })
  } catch (error) {
    console.error('Error fetching workout plans:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/plans/workout - Create a new workout plan
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'COACH') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const coach = await prisma.coach.findUnique({
      where: { userId: session.user.id },
    })

    if (!coach) {
      return NextResponse.json({ error: 'Coach not found' }, { status: 404 })
    }

    const body = await request.json()
    const validatedData = workoutPlanSchema.parse(body)

    const plan = await prisma.workoutPlan.create({
      data: {
        ...validatedData,
        difficulty: validatedData.difficulty as DifficultyLevel,
        coachId: coach.id,
      },
    })

    return NextResponse.json({ success: true, data: plan })
  } catch (error: any) {
    console.error('Error creating workout plan:', error)

    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid input data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
