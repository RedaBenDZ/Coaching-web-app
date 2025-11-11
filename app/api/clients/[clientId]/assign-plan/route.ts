import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const assignPlanSchema = z.object({
  planId: z.string(),
  planType: z.enum(['DIET', 'WORKOUT']),
})

// POST /api/clients/[clientId]/assign-plan
export async function POST(
  request: Request,
  { params }: { params: { clientId: string } }
) {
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
    const { planId, planType } = assignPlanSchema.parse(body)

    // Verify client belongs to this coach
    const client = await prisma.client.findFirst({
      where: {
        id: params.clientId,
        coachId: coach.id,
      },
    })

    if (!client) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 })
    }

    // Verify plan belongs to this coach
    if (planType === 'DIET') {
      const plan = await prisma.dietPlan.findFirst({
        where: {
          id: planId,
          coachId: coach.id,
        },
      })

      if (!plan) {
        return NextResponse.json({ error: 'Plan not found' }, { status: 404 })
      }
    } else {
      const plan = await prisma.workoutPlan.findFirst({
        where: {
          id: planId,
          coachId: coach.id,
        },
      })

      if (!plan) {
        return NextResponse.json({ error: 'Plan not found' }, { status: 404 })
      }
    }

    // Create client plan assignment
    const clientPlan = await prisma.clientPlan.create({
      data: {
        clientId: params.clientId,
        ...(planType === 'DIET'
          ? { dietPlanId: planId }
          : { workoutPlanId: planId }),
      },
      include: {
        dietPlan: true,
        workoutPlan: true,
      },
    })

    return NextResponse.json({ success: true, data: clientPlan })
  } catch (error: any) {
    console.error('Error assigning plan:', error)

    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid input data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
