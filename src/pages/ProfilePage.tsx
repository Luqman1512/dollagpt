import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { ArrowLeft, User, Mail, Lock, Loader2, Camera } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from 'sonner'

const profileSchema = z.object({
  displayName: z.string().min(2, 'Name must be at least 2 characters'),
})

const passwordSchema = z.object({
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine(data => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

type ProfileFormData = z.infer<typeof profileSchema>
type PasswordFormData = z.infer<typeof passwordSchema>

export default function ProfilePage() {
  const navigate = useNavigate()
  const { user, updateProfile, updatePassword } = useAuth()
  const [profileLoading, setProfileLoading] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      displayName: user?.user_metadata?.display_name || '',
    },
  })

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
    reset: resetPassword,
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  })

  const onProfileSubmit = async (data: ProfileFormData) => {
    setProfileLoading(true)
    const { error } = await updateProfile({ display_name: data.displayName })
    setProfileLoading(false)

    if (error) {
      toast.error('Failed to update profile')
    } else {
      toast.success('Profile updated successfully')
    }
  }

  const onPasswordSubmit = async (data: PasswordFormData) => {
    setPasswordLoading(true)
    const { error } = await updatePassword(data.newPassword)
    setPasswordLoading(false)

    if (error) {
      toast.error('Failed to update password')
    } else {
      toast.success('Password updated successfully')
      resetPassword()
    }
  }

  const userInitial = user?.email?.charAt(0).toUpperCase() || 'U'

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
        <h1 className="ml-4 font-display text-xl font-bold">Profile</h1>
      </header>

      <div className="max-w-2xl mx-auto p-6 space-y-8">
        {/* Avatar Section */}
        <div className="flex flex-col items-center py-8">
          <div className="relative">
            <Avatar className="w-24 h-24">
              <AvatarImage src={user?.user_metadata?.avatar_url} />
              <AvatarFallback className="bg-white text-black text-2xl font-bold">
                {userInitial}
              </AvatarFallback>
            </Avatar>
            <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-white text-black flex items-center justify-center hover:bg-white/90 transition-colors">
              <Camera className="w-4 h-4" />
            </button>
          </div>
          <h2 className="mt-4 font-display text-xl font-bold">
            {user?.user_metadata?.display_name || 'User'}
          </h2>
          <p className="text-muted-foreground">{user?.email}</p>
        </div>

        {/* Profile Form */}
        <div className="p-6 rounded-2xl bg-card border border-border">
          <h3 className="font-display text-lg font-semibold mb-6 flex items-center gap-2">
            <User className="w-5 h-5" />
            Profile Information
          </h3>

          <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="displayName">Display Name</Label>
              <Input
                id="displayName"
                placeholder="Your name"
                className="h-12 bg-background/50 border-border/50"
                {...registerProfile('displayName')}
              />
              {profileErrors.displayName && (
                <p className="text-destructive text-sm">{profileErrors.displayName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  id="email"
                  value={user?.email || ''}
                  disabled
                  className="pl-11 h-12 bg-background/30 border-border/30 text-muted-foreground"
                />
              </div>
              <p className="text-xs text-muted-foreground">Email cannot be changed</p>
            </div>

            <Button
              type="submit"
              disabled={profileLoading}
              className="bg-white text-black hover:bg-white/90"
            >
              {profileLoading ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : null}
              Save Changes
            </Button>
          </form>
        </div>

        <Separator />

        {/* Password Form */}
        <div className="p-6 rounded-2xl bg-card border border-border">
          <h3 className="font-display text-lg font-semibold mb-6 flex items-center gap-2">
            <Lock className="w-5 h-5" />
            Change Password
          </h3>

          <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="newPassword">New Password</Label>
              <Input
                id="newPassword"
                type="password"
                placeholder="••••••••"
                className="h-12 bg-background/50 border-border/50"
                {...registerPassword('newPassword')}
              />
              {passwordErrors.newPassword && (
                <p className="text-destructive text-sm">{passwordErrors.newPassword.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm New Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                className="h-12 bg-background/50 border-border/50"
                {...registerPassword('confirmPassword')}
              />
              {passwordErrors.confirmPassword && (
                <p className="text-destructive text-sm">{passwordErrors.confirmPassword.message}</p>
              )}
            </div>

            <Button
              type="submit"
              disabled={passwordLoading}
              className="bg-white text-black hover:bg-white/90"
            >
              {passwordLoading ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : null}
              Update Password
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
