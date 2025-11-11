import {
  User,
  Coach,
  Client,
  Subscription,
  Message,
  DietPlan,
  WorkoutPlan,
  ProgressEntry,
  Appointment,
  ClientPlan
} from '@prisma/client'

// Extended types with relations
export type UserWithRelations = User & {
  coach?: Coach
  client?: Client
}

export type CoachWithClients = Coach & {
  user: User
  clients: (Client & { user: User })[]
  subscriptions: Subscription[]
}

export type ClientWithCoach = Client & {
  user: User
  coach?: Coach & { user: User }
}

export type SubscriptionWithDetails = Subscription & {
  coach: Coach & { user: User }
  client: Client & { user: User }
}

export type MessageWithUsers = Message & {
  sender: User
  receiver: User
}

export type DietPlanWithDetails = DietPlan & {
  coach: Coach & { user: User }
}

export type WorkoutPlanWithDetails = WorkoutPlan & {
  coach: Coach & { user: User }
}

export type ClientPlanWithDetails = ClientPlan & {
  client: Client & { user: User }
  dietPlan?: DietPlan
  workoutPlan?: WorkoutPlan
}

export type ProgressEntryWithClient = ProgressEntry & {
  client: Client & { user: User }
}

export type AppointmentWithDetails = Appointment & {
  coach: Coach & { user: User }
  client: Client & { user: User }
}

// Dashboard Stats
export interface CoachDashboardStats {
  totalClients: number
  activeSubscriptions: number
  monthlyRevenue: number
  unreadMessages: number
  upcomingAppointments: number
}

export interface ClientDashboardStats {
  currentWeight: number
  targetWeight: number
  startWeight: number
  progressPercentage: number
  daysActive: number
  unreadMessages: number
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// Meal structure for DietPlan JSON
export interface Meal {
  name: string
  time: string
  foods: {
    name: string
    quantity: string
    calories: number
    protein: number
    carbs: number
    fats: number
  }[]
}

// Workout structure for WorkoutPlan JSON
export interface Exercise {
  name: string
  sets: number
  reps: string
  rest: string
  notes?: string
}

export interface WorkoutDay {
  day: string
  focus: string
  exercises: Exercise[]
}
