'use client'

import { ProgressEntry } from '@prisma/client'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { format } from 'date-fns'

export default function ProgressChart({ entries }: { entries: ProgressEntry[] }) {
  const data = entries
    .filter(entry => entry.weight)
    .reverse()
    .map(entry => ({
      date: format(new Date(entry.date), 'MMM dd'),
      weight: entry.weight,
    }))

  if (data.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No weight data available yet
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip />
        <Line
          type="monotone"
          dataKey="weight"
          stroke="#2563eb"
          strokeWidth={2}
          dot={{ fill: '#2563eb' }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
