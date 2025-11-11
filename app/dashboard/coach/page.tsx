import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Users, DollarSign, MessageSquare, Calendar } from 'lucide-react'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import ClientList from '@/components/coach/ClientList'
import { formatCurrency } from '@/lib/utils'

export default async function CoachDashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session || session.user.role !== 'COACH') {
    redirect('/login')
  }

  // Fetch coach data and stats
  const coach = await prisma.coach.findUnique({
    where: { userId: session.user.id },
    include: {
      clients: {
        include: {
          user: true,
        },
      },
      subscriptions: {
        where: {
          status: 'ACTIVE',
        },
      },
    },
  })

  if (!coach) {
    redirect('/login')
  }

  // Calculate stats
  const totalClients = coach.clients.length
  const activeSubscriptions = coach.subscriptions.length
  const monthlyRevenue = coach.subscriptions.reduce(
    (sum, sub) => sum + sub.monthlyPrice,
    0
  )

  // Get unread messages count
  const unreadMessages = await prisma.message.count({
    where: {
      receiverId: session.user.id,
      isRead: false,
    },
  })

  // Get upcoming appointments
  const upcomingAppointments = await prisma.appointment.count({
    where: {
      coachId: coach.id,
      status: 'SCHEDULED',
      scheduledDate: {
        gte: new Date(),
      },
    },
  })

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {session.user.name}</h1>
          <p className="text-gray-600">Here&apos;s an overview of your coaching business</p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
              <Users className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalClients}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
              <DollarSign className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeSubscriptions}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(monthlyRevenue)}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Unread Messages</CardTitle>
              <MessageSquare className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{unreadMessages}</div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Clients */}
        <Card>
          <CardHeader>
            <CardTitle>Your Clients</CardTitle>
          </CardHeader>
          <CardContent>
            <ClientList clients={coach.clients} />
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
