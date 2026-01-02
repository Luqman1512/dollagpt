import { Bot } from 'lucide-react'

export default function TypingIndicator() {
  return (
    <div className="flex gap-4">
      {/* Avatar */}
      <div className="shrink-0 w-9 h-9 rounded-xl bg-card border border-border flex items-center justify-center">
        <Bot className="w-5 h-5" />
      </div>

      {/* Typing Dots */}
      <div className="flex items-center gap-1.5 px-4 py-3 rounded-2xl rounded-tl-md bg-card border border-border">
        <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce-dots" />
        <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce-dots animate-bounce-dots-delay-1" />
        <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce-dots animate-bounce-dots-delay-2" />
      </div>
    </div>
  )
}
