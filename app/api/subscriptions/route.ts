import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { SubscriptionTier, SubscriptionStatus } from '@prisma/client'

const subscriptionSchema = z.object({
  coachId: z.string(),
  tier: z.enum(['BASIC', 'PREMIUM', 'PLATINUM']),
  monthlyPrice: z.number().positive(),
})

// POST /api/subscriptions - Create a new subscription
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
    const validatedData = subscriptionSchema.parse(body)

    // Check if client already has active subscription with this coach
    const existingSubscription = await prisma.subscription.findFirst({
      where: {
        clientId: client.id,
        coachId: validatedData.coachId,
        status: 'ACTIVE',
      },
    })

    if (existingSubscription) {
      return NextResponse.json(
        { error: 'Active subscription already exists' },
        { status: 400 }
      )
    }

    const subscription = await prisma.subscription.create({
      data: {
        clientId: client.id,
        coachId: validatedData.coachId,
        tier: validatedData.tier as SubscriptionTier,
        monthlyPrice: validatedData.monthlyPrice,
        status: 'PENDING' as SubscriptionStatus,
        startDate: new Date(),
      },
      include: {
        coach: {
          include: {
            user: true,
          },
        },
        client: {
          include: {
            user: true,
          },
        },
      },
    })

    // Assign client to coach
    await prisma.client.update({
      where: { id: client.id },
      data: { coachId: validatedData.coachId },
    })

    return NextResponse.json({ success: true, data: subscription })
  } catch (error: any) {
    console.error('Error creating subscription:', error)

    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid input data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// GET /api/subscriptions - Get subscriptions (filtered by role)
export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    let subscriptions

    if (session.user.role === 'COACH') {
      const coach = await prisma.coach.findUnique({
        where: { userId: session.user.id },
      })

      if (!coach) {
        return NextResponse.json({ error: 'Coach not found' }, { status: 404 })
      }

      subscriptions = await prisma.subscription.findMany({
        where: { coachId: coach.id },
        include: {
          client: {
            include: {
              user: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      })
    } else {
      const client = await prisma.client.findUnique({
        where: { userId: session.user.id },
      })

      if (!client) {
        return NextResponse.json({ error: 'Client not found' }, { status: 404 })
      }

      subscriptions = await prisma.subscription.findMany({
        where: { clientId: client.id },
        include: {
          coach: {
            include: {
              user: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      })
    }

    return NextResponse.json({ success: true, data: subscriptions })
  } catch (error) {
    console.error('Error fetching subscriptions:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
