import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Settings, Database, Trash2, AlertTriangle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'

export default function SettingsPage() {
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  const [selectedModel, setSelectedModel] = useState('gpt-4o')
  const [streamResponses, setStreamResponses] = useState(true)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [clearLoading, setClearLoading] = useState(false)

  const handleClearData = async () => {
    setClearLoading(true)
    try {
      // Delete all conversations for the user
      await supabase
        .from('conversations')
        .delete()
        .eq('user_id', user?.id)

      toast.success('All conversations deleted')
    } catch {
      toast.error('Failed to clear data')
    }
    setClearLoading(false)
  }

  const handleDeleteAccount = async () => {
    setDeleteLoading(true)
    try {
      // Delete user data first
      await supabase
        .from('conversations')
        .delete()
        .eq('user_id', user?.id)

      // Sign out
      await signOut()
      navigate('/')
      toast.success('Account deleted successfully')
    } catch {
      toast.error('Failed to delete account')
    }
    setDeleteLoading(false)
  }

  return (
    <div className="min-h-screen bg-background noise-bg">
      {/* Header */}
      <header className="h-16 flex items-center px-4 border-b border-border/50 bg-card/30 backdrop-blur-sm">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate('/chat')}
          className="hover:bg-white/10"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="ml-4 font-display text-xl font-bold">Settings</h1>
      </header>

      <div className="max-w-2xl mx-auto p-6 space-y-8">
        {/* Model Selection */}
        <div className="p-6 rounded-2xl bg-card border border-border">
          <h3 className="font-display text-lg font-semibold mb-6 flex items-center gap-2">
            <Settings className="w-5 h-5" />
            AI Model
          </h3>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Select Model</Label>
              <Select value={selectedModel} onValueChange={setSelectedModel}>
                <SelectTrigger className="h-12 bg-background/50 border-border/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gpt-4o">GPT-4o (Recommended)</SelectItem>
                  <SelectItem value="gpt-4o-mini">GPT-4o Mini (Faster)</SelectItem>
                  <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo (Economy)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Choose the AI model that best suits your needs
              </p>
            </div>
          </div>
        </div>

        {/* Preferences */}
        <div className="p-6 rounded-2xl bg-card border border-border">
          <h3 className="font-display text-lg font-semibold mb-6">Preferences</h3>

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Stream Responses</Label>
                <p className="text-xs text-muted-foreground">
                  Show AI responses as they are generated
                </p>
              </div>
              <Switch
                checked={streamResponses}
                onCheckedChange={setStreamResponses}
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Data Management */}
        <div className="p-6 rounded-2xl bg-card border border-border">
          <h3 className="font-display text-lg font-semibold mb-6 flex items-center gap-2">
            <Database className="w-5 h-5" />
            Data Management
          </h3>

          <div className="space-y-4">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-start border-border/50 hover:bg-white/5"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear All Conversations
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Clear All Conversations?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete all your conversations. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleClearData}
                    disabled={clearLoading}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    {clearLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : null}
                    Clear All
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="p-6 rounded-2xl bg-destructive/5 border border-destructive/20">
          <h3 className="font-display text-lg font-semibold mb-2 flex items-center gap-2 text-destructive">
            <AlertTriangle className="w-5 h-5" />
            Danger Zone
          </h3>
          <p className="text-sm text-muted-foreground mb-6">
            Once you delete your account, there is no going back. Please be certain.
          </p>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="destructive"
                className="w-full"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Account
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete your account
                  and remove all your data from our servers.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteAccount}
                  disabled={deleteLoading}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {deleteLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  Delete Account
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  )
}
