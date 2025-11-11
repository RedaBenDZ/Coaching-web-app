import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { TrendingUp, Target, Calendar, MessageSquare } from 'lucide-react'
import DashboardLayout from '@/components/layouts/DashboardLayout'
import ProgressChart from '@/components/client/ProgressChart'
import { getProgressPercentage } from '@/lib/utils'

export default async function ClientDashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session || session.user.role !== 'CLIENT') {
    redirect('/login')
  }

  // Fetch client data
  const client = await prisma.client.findUnique({
    where: { userId: session.user.id },
    include: {
      user: true,
      coach: {
        include: {
          user: true,
        },
      },
      progressEntries: {
        orderBy: {
          date: 'desc',
        },
        take: 10,
      },
      clientPlans: {
        where: {
          isCompleted: false,
        },
        include: {
          dietPlan: true,
          workoutPlan: true,
        },
      },
    },
  })

  if (!client) {
    redirect('/login')
  }

  // Calculate stats
  const progressPercentage = client.startingWeight && client.targetWeight && client.currentWeight
    ? getProgressPercentage(client.currentWeight, client.startingWeight, client.targetWeight)
    : 0

  const daysActive = Math.floor(
    (new Date().getTime() - new Date(client.createdAt).getTime()) / (1000 * 60 * 60 * 24)
  )

  // Get unread messages
  const unreadMessages = await prisma.message.count({
    where: {
      receiverId: session.user.id,
      isRead: false,
    },
  })

  // Get upcoming appointments
  const upcomingAppointments = await prisma.appointment.count({
    where: {
      clientId: client.id,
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
          <p className="text-gray-600">Track your progress and stay on top of your goals</p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Current Weight</CardTitle>
              <TrendingUp className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {client.currentWeight ? `${client.currentWeight} kg` : 'Not set'}
              </div>
              {client.targetWeight && (
                <p className="text-xs text-gray-600 mt-1">Goal: {client.targetWeight} kg</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Progress</CardTitle>
              <Target className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{progressPercentage}%</div>
              <p className="text-xs text-gray-600 mt-1">Of your goal</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Days Active</CardTitle>
              <Calendar className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{daysActive}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Messages</CardTitle>
              <MessageSquare className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{unreadMessages}</div>
              <p className="text-xs text-gray-600 mt-1">Unread</p>
            </CardContent>
          </Card>
        </div>

        {/* Coach Info */}
        {client.coach && (
          <Card>
            <CardHeader>
              <CardTitle>Your Coach</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-4">
                <div className="h-16 w-16 rounded-full bg-blue-600 flex items-center justify-center text-white text-2xl font-semibold">
                  {client.coach.user.name[0].toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-semibold">{client.coach.user.name}</h3>
                  <p className="text-gray-600">{client.coach.user.email}</p>
                  {client.coach.specialization.length > 0 && (
                    <p className="text-sm text-gray-500 mt-1">
                      {client.coach.specialization.join(', ')}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Progress Chart */}
        {client.progressEntries.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Weight Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <ProgressChart entries={client.progressEntries} />
            </CardContent>
          </Card>
        )}

        {/* Active Plans */}
        {client.clientPlans.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Active Plans</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {client.clientPlans.map((plan) => (
                  <div key={plan.id} className="p-3 border rounded-md">
                    <p className="font-medium">
                      {plan.dietPlan?.name || plan.workoutPlan?.name}
                    </p>
                    <p className="text-sm text-gray-600">
                      {plan.dietPlan ? 'Diet Plan' : 'Workout Plan'}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
}
