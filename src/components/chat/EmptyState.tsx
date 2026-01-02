import { MessageSquare, Lightbulb, Code, BookOpen, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface EmptyStateProps {
  onSuggestionClick: (suggestion: string) => void
}

const suggestions = [
  {
    icon: Lightbulb,
    text: 'Explain quantum computing in simple terms',
  },
  {
    icon: Code,
    text: 'Write a Python function to sort a list',
  },
  {
    icon: BookOpen,
    text: 'Summarize the key points of machine learning',
  },
  {
    icon: Sparkles,
    text: 'Help me brainstorm creative project ideas',
  },
]

export default function EmptyState({ onSuggestionClick }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      {/* Logo */}
      <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-white/20 to-white/5 border border-white/10 flex items-center justify-center mb-8">
        <MessageSquare className="w-10 h-10 text-white/80" />
      </div>

      {/* Title */}
      <h2 className="font-display text-3xl font-bold text-gradient mb-3">
        How can I help you today?
      </h2>
      <p className="text-muted-foreground text-center max-w-md mb-10">
        I'm DOLLAH GPT, your intelligent AI assistant. Ask me anything or try one of the suggestions below.
      </p>

      {/* Suggestions Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
        {suggestions.map((suggestion, index) => (
          <Button
            key={index}
            variant="outline"
            onClick={() => onSuggestionClick(suggestion.text)}
            className="h-auto p-4 justify-start text-left border-border/50 bg-card/30 hover:bg-card/60 hover:border-white/20 transition-all duration-200"
          >
            <suggestion.icon className="w-5 h-5 mr-3 text-muted-foreground shrink-0" />
            <span className="text-sm">{suggestion.text}</span>
          </Button>
        ))}
      </div>
    </div>
  )
}
