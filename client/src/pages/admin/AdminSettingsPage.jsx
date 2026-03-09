import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Shield, User, Key, Save } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../services/api'
import useAuthStore from '../../store/authStore'

export default function AdminSettingsPage() {
  const { admin } = useAuthStore()
  const [activeTab, setActiveTab] = useState('profile')

  const profileForm = useForm({ defaultValues: { name: admin?.name, email: admin?.email } })
  const passwordForm = useForm()

  const updateProfile = useMutation({
    mutationFn: (data) => api.patch('/auth/profile', data),
    onSuccess: () => toast.success('Profile updated!'),
    onError: (err) => toast.error(err.response?.data?.error || 'Failed')
  })

  const changePassword = useMutation({
    mutationFn: (data) => api.patch('/auth/change-password', data),
    onSuccess: () => { toast.success('Password changed!'); passwordForm.reset() },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed')
  })

  const tabs = [
    { id: 'profile', icon: User, label: 'Profile' },
    { id: 'security', icon: Shield, label: 'Security' },
  ]

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div>
        <h1 className="text-2xl font-display font-bold">Settings</h1>
        <p className="text-dark-400 text-sm mt-1">Manage your account preferences</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-dark-900 border border-dark-700 p-1 rounded-xl w-fit">
        {tabs.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === id ? 'bg-brand-500 text-white' : 'text-dark-400 hover:text-white'
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="card p-6 space-y-6 animate-fade-in">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-purple-500 flex items-center justify-center text-2xl font-bold text-white">
              {admin?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <h3 className="font-semibold text-white">{admin?.name}</h3>
              <p className="text-dark-400 text-sm">{admin?.email}</p>
              <span className="badge badge-purple mt-1">{admin?.role}</span>
            </div>
          </div>

          <form onSubmit={profileForm.handleSubmit(data => updateProfile.mutate(data))} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input {...profileForm.register('name', { required: true })} className="input-field" />
            </div>
            <div>
              <label className="label">Email Address</label>
              <input {...profileForm.register('email', { required: true })} type="email" className="input-field" />
            </div>
            <button type="submit" disabled={updateProfile.isPending} className="btn-primary">
              <Save className="w-4 h-4" />
              {updateProfile.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="card p-6 animate-fade-in">
          <h3 className="font-display font-bold mb-1">Change Password</h3>
          <p className="text-dark-400 text-sm mb-6">Ensure your account stays secure with a strong password.</p>

          <form onSubmit={passwordForm.handleSubmit(data => changePassword.mutate(data))} className="space-y-4">
            <div>
              <label className="label">Current Password</label>
              <input {...passwordForm.register('currentPassword', { required: true })} type="password" className="input-field" />
            </div>
            <div>
              <label className="label">New Password</label>
              <input {...passwordForm.register('newPassword', { required: true, minLength: 8 })} type="password" className="input-field" placeholder="Min 8 characters" />
            </div>
            <div>
              <label className="label">Confirm New Password</label>
              <input
                {...passwordForm.register('confirmPassword', {
                  required: true,
                  validate: (val) => {
                    if (val !== passwordForm.watch('newPassword')) return 'Passwords do not match'
                    return true
                  }
                })}
                type="password"
                className="input-field"
              />
              {passwordForm.formState.errors.confirmPassword && (
                <p className="text-red-400 text-xs mt-1">{passwordForm.formState.errors.confirmPassword.message}</p>
              )}
            </div>
            <button type="submit" disabled={changePassword.isPending} className="btn-primary">
              <Key className="w-4 h-4" />
              {changePassword.isPending ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
