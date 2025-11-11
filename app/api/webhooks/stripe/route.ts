import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import Stripe from 'stripe'
import { prisma } from '@/lib/prisma'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-11-20.acacia',
})

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

export async function POST(request: Request) {
  try {
    const body = await request.text()
    const signature = headers().get('stripe-signature')!

    let event: Stripe.Event

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
    } catch (err: any) {
      console.error('Webhook signature verification failed:', err.message)
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session

        // Update subscription status
        if (session.metadata?.subscriptionId) {
          await prisma.subscription.update({
            where: { id: session.metadata.subscriptionId },
            data: {
              status: 'ACTIVE',
              stripeSubscriptionId: session.subscription as string,
              stripeCustomerId: session.customer as string,
            },
          })
        }
        break
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription

        // Find our subscription by Stripe subscription ID
        const ourSubscription = await prisma.subscription.findFirst({
          where: { stripeSubscriptionId: subscription.id },
        })

        if (ourSubscription) {
          await prisma.subscription.update({
            where: { id: ourSubscription.id },
            data: {
              status: subscription.status === 'active' ? 'ACTIVE' : 'CANCELLED',
            },
          })
        }
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription

        // Mark subscription as cancelled
        const ourSubscription = await prisma.subscription.findFirst({
          where: { stripeSubscriptionId: subscription.id },
        })

        if (ourSubscription) {
          await prisma.subscription.update({
            where: { id: ourSubscription.id },
            data: {
              status: 'CANCELLED',
              endDate: new Date(),
            },
          })
        }
        break
      }

      default:
        console.log(`Unhandled event type ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 })
  }
}
