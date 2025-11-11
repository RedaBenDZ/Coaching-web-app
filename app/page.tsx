import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Dumbbell, Users, TrendingUp, MessageCircle } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Navigation */}
      <nav className="border-b bg-white/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Dumbbell className="h-8 w-8 text-blue-600" />
            <span className="text-2xl font-bold text-gray-900">CoachPlatform</span>
          </div>
          <div className="space-x-4">
            <Link href="/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link href="/register">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          Transform Your Fitness Journey
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Connect with professional coaches who provide personalized nutrition and workout plans,
          track your progress, and achieve your fitness goals.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/register?role=client">
            <Button size="lg">Find a Coach</Button>
          </Link>
          <Link href="/register?role=coach">
            <Button size="lg" variant="outline">Become a Coach</Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">Everything You Need to Succeed</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <FeatureCard
            icon={<Users className="h-10 w-10 text-blue-600" />}
            title="Expert Coaches"
            description="Work with certified professionals specialized in nutrition and fitness"
          />
          <FeatureCard
            icon={<Dumbbell className="h-10 w-10 text-blue-600" />}
            title="Custom Plans"
            description="Get personalized diet and workout plans tailored to your goals"
          />
          <FeatureCard
            icon={<TrendingUp className="h-10 w-10 text-blue-600" />}
            title="Track Progress"
            description="Monitor your weight, measurements, and progress photos over time"
          />
          <FeatureCard
            icon={<MessageCircle className="h-10 w-10 text-blue-600" />}
            title="Real-time Chat"
            description="Stay connected with your coach through instant messaging"
          />
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Start Your Transformation?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Join thousands of clients achieving their fitness goals with professional guidance
          </p>
          <Link href="/register">
            <Button size="lg" variant="secondary">
              Get Started Today
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-gray-600">
          <p>&copy; 2024 CoachPlatform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  )
}
