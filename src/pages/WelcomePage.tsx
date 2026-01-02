import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MessageSquare, Sparkles, Zap, Shield } from 'lucide-react'
import { Button } from '@/components/ui/button'
import SignInForm from '@/components/auth/SignInForm'
import SignUpForm from '@/components/auth/SignUpForm'

export default function WelcomePage() {
  const [showAuth, setShowAuth] = useState<'signin' | 'signup' | null>(null)
  const navigate = useNavigate()

  const features = [
    {
      icon: Sparkles,
      title: 'Intelligent AI',
      description: 'Powered by advanced GPT models for natural conversations',
    },
    {
      icon: Zap,
      title: 'Lightning Fast',
      description: 'Instant responses with real-time streaming',
    },
    {
      icon: Shield,
      title: 'Secure & Private',
      description: 'Your conversations are encrypted and protected',
    },
  ]

  return (
    <div className="min-h-screen noise-bg flex flex-col">
      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto"
        >
          {/* Logo */}
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center shadow-lg shadow-white/20">
              <MessageSquare className="w-8 h-8 text-black" />
            </div>
          </div>

          {/* Title */}
          <h1 className="font-display text-5xl md:text-7xl font-bold text-gradient mb-4">
            DOLLAH GPT
          </h1>

          {/* Tagline */}
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-xl mx-auto">
            Your intelligent AI companion for meaningful conversations
          </p>

          {/* CTA Buttons */}
          {!showAuth && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex flex-col gap-4 justify-center items-center"
            >
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  size="lg"
                  className="px-8 py-6 text-lg font-semibold bg-white text-black hover:bg-white/90 transition-all duration-200 active:scale-95"
                  onClick={() => setShowAuth('signin')}
                >
                  Sign In
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="px-8 py-6 text-lg font-semibold border-white/20 hover:bg-white/10 transition-all duration-200 active:scale-95"
                  onClick={() => setShowAuth('signup')}
                >
                  Create Account
                </Button>
              </div>
              <Button
                size="lg"
                variant="ghost"
                className="px-8 py-4 text-base text-muted-foreground hover:text-white transition-all duration-200"
                onClick={() => navigate('/free-chat')}
              >
                Try Free Chat (No History) →
              </Button>
            </motion.div>
          )}

          {/* Auth Forms */}
          {showAuth && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="w-full max-w-md mx-auto"
            >
              {showAuth === 'signin' ? (
                <SignInForm
                  onSuccess={() => navigate('/chat')}
                  onSwitchToSignUp={() => setShowAuth('signup')}
                />
              ) : (
                <SignUpForm
                  onSuccess={() => navigate('/chat')}
                  onSwitchToSignIn={() => setShowAuth('signin')}
                />
              )}
              <Button
                variant="ghost"
                className="mt-4 text-muted-foreground hover:text-white"
                onClick={() => setShowAuth(null)}
              >
                ← Back to home
              </Button>
            </motion.div>
          )}
        </motion.div>

        {/* Features */}
        {!showAuth && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 w-full max-w-4xl px-4"
          >
            {features.map((feature, index) => (
              <div
                key={index}
                className="p-6 rounded-2xl bg-card/50 border border-border/50 backdrop-blur-sm hover:bg-card/80 transition-all duration-300"
              >
                <feature.icon className="w-10 h-10 text-white/80 mb-4" />
                <h3 className="font-display text-lg font-semibold mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {feature.description}
                </p>
              </div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Footer */}
      <footer className="py-6 text-center text-muted-foreground text-sm">
        <p>© 2024 DOLLAH GPT. All rights reserved.</p>
      </footer>
    </div>
  )
}
