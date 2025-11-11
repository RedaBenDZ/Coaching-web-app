import { Role } from '@prisma/client'
import NextAuth, { DefaultSession } from 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      role: Role
      coachId?: string
      clientId?: string
    } & DefaultSession['user']
  }

  interface User {
    role: Role
    coachId?: string
    clientId?: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    role: Role
    coachId?: string
    clientId?: string
  }
}
