import { Mail, CheckCircle, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface EmailConfirmationMessageProps {
  email: string
  onBackToSignIn: () => void
}

export default function EmailConfirmationMessage({ email, onBackToSignIn }: EmailConfirmationMessageProps) {
  const openGmail = () => {
    window.open('https://mail.google.com', '_blank')
  }

  return (
    <div className="w-full p-8 rounded-2xl bg-card border border-border shadow-2xl text-center">
      <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-green-500/20 flex items-center justify-center">
        <CheckCircle className="w-8 h-8 text-green-500" />
      </div>
      
      <h2 className="font-display text-2xl font-bold mb-2">Semak Email Anda!</h2>
      <p className="text-muted-foreground mb-4">
        Kami telah hantar email pengesahan ke:
      </p>
      
      <div className="flex items-center justify-center gap-2 p-3 rounded-lg bg-background/50 mb-6">
        <Mail className="w-5 h-5 text-muted-foreground" />
        <span className="font-medium">{email}</span>
      </div>
      
      <p className="text-sm text-muted-foreground mb-6">
        Sila klik link dalam email untuk sahkan akaun anda. 
        Jika tidak nampak email, sila semak folder <strong>spam</strong> atau <strong>promotions</strong>.
      </p>

      <Button
        onClick={openGmail}
        className="w-full mb-3 bg-white text-black hover:bg-white/90"
      >
        <ExternalLink className="w-4 h-4 mr-2" />
        Buka Gmail
      </Button>
      
      <Button
        variant="outline"
        onClick={onBackToSignIn}
        className="w-full border-border/50 hover:bg-white/5"
      >
        Kembali ke Sign In
      </Button>

      <p className="mt-4 text-xs text-muted-foreground">
        Selepas klik link dalam email, anda akan terus ke halaman chat.
      </p>
    </div>
  )
}
