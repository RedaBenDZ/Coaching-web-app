'use client'

import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import {
  Dumbbell,
  LayoutDashboard,
  Users,
  FileText,
  MessageSquare,
  Settings,
  Calendar,
  TrendingUp,
  LogOut
} from 'lucide-react'
import { cn } from '@/lib/utils'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession()
  const pathname = usePathname()
  const isCoach = session?.user?.role === 'COACH'

  const coachNavigation = [
    { name: 'Dashboard', href: '/dashboard/coach', icon: LayoutDashboard },
    { name: 'Clients', href: '/dashboard/coach/clients', icon: Users },
    { name: 'Plans', href: '/dashboard/coach/plans', icon: FileText },
    { name: 'Messages', href: '/dashboard/coach/messages', icon: MessageSquare },
    { name: 'Appointments', href: '/dashboard/coach/appointments', icon: Calendar },
    { name: 'Settings', href: '/dashboard/coach/settings', icon: Settings },
  ]

  const clientNavigation = [
    { name: 'Dashboard', href: '/dashboard/client', icon: LayoutDashboard },
    { name: 'My Plans', href: '/dashboard/client/plans', icon: FileText },
    { name: 'Progress', href: '/dashboard/client/progress', icon: TrendingUp },
    { name: 'Messages', href: '/dashboard/client/messages', icon: MessageSquare },
    { name: 'Appointments', href: '/dashboard/client/appointments', icon: Calendar },
    { name: 'Settings', href: '/dashboard/client/settings', icon: Settings },
  ]

  const navigation = isCoach ? coachNavigation : clientNavigation

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200">
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center space-x-2 p-6 border-b">
            <Dumbbell className="h-8 w-8 text-blue-600" />
            <span className="text-xl font-bold">CoachPlatform</span>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    'flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  <span>{item.name}</span>
                </Link>
              )
            })}
          </nav>

          {/* User Info & Logout */}
          <div className="p-4 border-t">
            <div className="flex items-center space-x-3 mb-3">
              <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold">
                {session?.user?.name?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{session?.user?.name}</p>
                <p className="text-xs text-gray-500 truncate">{session?.user?.email}</p>
              </div>
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => signOut({ callbackUrl: '/' })}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="pl-64">
        <main className="p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
