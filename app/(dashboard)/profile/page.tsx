'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import toast from 'react-hot-toast'
import { User, Save, Lock, Loader2, Camera } from 'lucide-react'
import { UserAvatar } from '@/components/shared/UserAvatar'
import {
  updateProfileSchema,
  changePasswordSchema,
  type UpdateProfileInput,
  type ChangePasswordInput,
} from '@/lib/validations'

export default function ProfilePage() {
  const { data: session, update } = useSession()
  const queryClient = useQueryClient()
  const [activeSection, setActiveSection] = useState<'profile' | 'password'>('profile')

  const {
    register: profileRegister,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors, isSubmitting: profileSubmitting },
  } = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: session?.user?.name || '',
      avatarUrl: session?.user?.image || '',
    },
  })

  const {
    register: passwordRegister,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    formState: { errors: passwordErrors, isSubmitting: passwordSubmitting },
  } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
  })

  const onProfileSubmit = async (data: UpdateProfileInput) => {
    try {
      await axios.patch('/api/users/profile', data)
      await update({ name: data.name, image: data.avatarUrl })
      toast.success('Profile updated!')
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.error || 'Failed to update profile')
      }
    }
  }

  const onPasswordSubmit = async (data: ChangePasswordInput) => {
    try {
      await axios.patch('/api/users/password', data)
      toast.success('Password changed!')
      resetPassword()
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.error || 'Failed to change password')
      }
    }
  }

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <h1 className="text-2xl font-bold text-slate-900">Profile Settings</h1>

      {/* Avatar preview */}
      <div className="card flex items-center gap-4">
        <UserAvatar
          name={session?.user?.name || 'User'}
          avatarUrl={session?.user?.image}
          size="xl"
        />
        <div>
          <p className="font-semibold text-slate-900">{session?.user?.name}</p>
          <p className="text-sm text-slate-500">{session?.user?.email}</p>
        </div>
      </div>

      {/* Section tabs */}
      <div className="flex gap-2 bg-slate-100 p-1 rounded-xl">
        <button
          onClick={() => setActiveSection('profile')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
            activeSection === 'profile'
              ? 'bg-white text-brand-primary shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <User size={14} />
          Profile
        </button>
        <button
          onClick={() => setActiveSection('password')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
            activeSection === 'password'
              ? 'bg-white text-brand-primary shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Lock size={14} />
          Password
        </button>
      </div>

      {/* Profile form */}
      {activeSection === 'profile' && (
        <div className="card animate-fade-in">
          <h2 className="font-semibold text-slate-900 mb-4">Edit Profile</h2>
          <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-4">
            <div>
              <label htmlFor="profile-name" className="label">Full Name</label>
              <input
                id="profile-name"
                type="text"
                className="input-field"
                {...profileRegister('name')}
              />
              {profileErrors.name && (
                <p className="mt-1 text-xs text-red-500">{profileErrors.name.message}</p>
              )}
            </div>
            <div>
              <label htmlFor="profile-avatar" className="label">
                Avatar URL <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <input
                id="profile-avatar"
                type="url"
                placeholder="https://..."
                className="input-field"
                {...profileRegister('avatarUrl')}
              />
              {profileErrors.avatarUrl && (
                <p className="mt-1 text-xs text-red-500">{profileErrors.avatarUrl.message}</p>
              )}
            </div>
            <button
              id="profile-save"
              type="submit"
              disabled={profileSubmitting}
              className="btn-primary w-full flex items-center justify-center gap-2 py-2.5"
            >
              {profileSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={14} />
                  Save Changes
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* Password form */}
      {activeSection === 'password' && (
        <div className="card animate-fade-in">
          <h2 className="font-semibold text-slate-900 mb-4">Change Password</h2>
          <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-4">
            <div>
              <label htmlFor="current-password" className="label">Current Password</label>
              <input
                id="current-password"
                type="password"
                className="input-field"
                {...passwordRegister('currentPassword')}
              />
              {passwordErrors.currentPassword && (
                <p className="mt-1 text-xs text-red-500">{passwordErrors.currentPassword.message}</p>
              )}
            </div>
            <div>
              <label htmlFor="new-password" className="label">New Password</label>
              <input
                id="new-password"
                type="password"
                className="input-field"
                {...passwordRegister('newPassword')}
              />
              {passwordErrors.newPassword && (
                <p className="mt-1 text-xs text-red-500">{passwordErrors.newPassword.message}</p>
              )}
            </div>
            <div>
              <label htmlFor="confirm-new-password" className="label">Confirm New Password</label>
              <input
                id="confirm-new-password"
                type="password"
                className="input-field"
                {...passwordRegister('confirmNewPassword')}
              />
              {passwordErrors.confirmNewPassword && (
                <p className="mt-1 text-xs text-red-500">{passwordErrors.confirmNewPassword.message}</p>
              )}
            </div>
            <button
              id="password-save"
              type="submit"
              disabled={passwordSubmitting}
              className="btn-primary w-full flex items-center justify-center gap-2 py-2.5"
            >
              {passwordSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Changing...
                </>
              ) : (
                <>
                  <Lock size={14} />
                  Change Password
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
