import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// PUT /api/messages/[messageId]/read - Mark a message as read
export async function PUT(
  request: Request,
  { params }: { params: { messageId: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify the message belongs to the current user (as receiver)
    const message = await prisma.message.findFirst({
      where: {
        id: params.messageId,
        receiverId: session.user.id,
      },
    })

    if (!message) {
      return NextResponse.json({ error: 'Message not found' }, { status: 404 })
    }

    const updatedMessage = await prisma.message.update({
      where: { id: params.messageId },
      data: { isRead: true },
    })

    return NextResponse.json({ success: true, data: updatedMessage })
  } catch (error) {
    console.error('Error marking message as read:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
