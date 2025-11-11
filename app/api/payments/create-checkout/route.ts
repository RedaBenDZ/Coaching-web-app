import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-11-20.acacia',
})

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'CLIENT') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { subscriptionId } = await request.json()

    const subscription = await prisma.subscription.findUnique({
      where: { id: subscriptionId },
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

    if (!subscription || subscription.client.userId !== session.user.id) {
      return NextResponse.json({ error: 'Subscription not found' }, { status: 404 })
    }

    // Create Stripe checkout session
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `${subscription.tier} Coaching Plan`,
              description: `Monthly coaching with ${subscription.coach.user.name}`,
            },
            unit_amount: Math.round(subscription.monthlyPrice * 100),
            recurring: {
              interval: 'month',
            },
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXTAUTH_URL}/dashboard/client?payment=success`,
      cancel_url: `${process.env.NEXTAUTH_URL}/dashboard/client?payment=cancelled`,
      client_reference_id: subscriptionId,
      customer_email: subscription.client.user.email,
      metadata: {
        subscriptionId: subscription.id,
        clientId: subscription.clientId,
        coachId: subscription.coachId,
      },
    })

    return NextResponse.json({
      success: true,
      data: { url: checkoutSession.url },
    })
  } catch (error) {
    console.error('Error creating checkout session:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
