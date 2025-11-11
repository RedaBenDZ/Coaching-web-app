import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  // Redirect based on user role
  if (session.user.role === 'COACH') {
    redirect('/dashboard/coach')
  } else {
    redirect('/dashboard/client')
  }
}
