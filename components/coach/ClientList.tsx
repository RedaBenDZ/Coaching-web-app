'use client'

import Link from 'next/link'
import { Client, User } from '@prisma/client'
import { Button } from '@/components/ui/Button'
import { MessageSquare, TrendingUp } from 'lucide-react'

type ClientWithUser = Client & { user: User }

export default function ClientList({ clients }: { clients: ClientWithUser[] }) {
  if (clients.length === 0) {
    return (
      <div className="text-center py-12">
        <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No clients yet</h3>
        <p className="text-gray-600">Start inviting clients to grow your coaching business</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {clients.map((client) => (
        <div
          key={client.id}
          className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center space-x-4">
            <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
              {client.user.name[0].toUpperCase()}
            </div>
            <div>
              <h4 className="font-medium">{client.user.name}</h4>
              <p className="text-sm text-gray-600">{client.user.email}</p>
              {client.currentWeight && (
                <p className="text-xs text-gray-500 mt-1">
                  Current: {client.currentWeight}kg | Target: {client.targetWeight}kg
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Link href={`/dashboard/coach/clients/${client.id}`}>
              <Button size="sm" variant="outline">
                <TrendingUp className="h-4 w-4 mr-1" />
                View Progress
              </Button>
            </Link>
            <Link href={`/dashboard/coach/messages?clientId=${client.userId}`}>
              <Button size="sm" variant="ghost">
                <MessageSquare className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      ))}
    </div>
  )
}

function Users({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}
