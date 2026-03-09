import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Plus, Trash2, UserCheck, UserX, Users, Shield,
  Key, Pencil, X, Eye, EyeOff, ChevronDown, AlertTriangle, Check
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { formatDistanceToNow } from 'date-fns'
import api from '../../services/api'
import useAuthStore from '../../store/authStore'

// ── Constants ──────────────────────────────────────────────────────────────
const ROLE_META = {
  super_admin: { label: 'Super Admin', color: '#6d28d9', bg: 'rgba(124,58,237,0.09)', border: 'rgba(124,58,237,0.2)' },
  admin:       { label: 'Admin',       color: '#0284c7', bg: 'rgba(14,165,233,0.09)',  border: 'rgba(14,165,233,0.2)' },
  editor:      { label: 'Editor',      color: '#059669', bg: 'rgba(16,185,129,0.09)',  border: 'rgba(16,185,129,0.2)' },
}

function RoleBadge({ role }) {
  const m = ROLE_META[role] || ROLE_META.editor
  return (
    <span className="badge text-xs"
      style={{ background: m.bg, color: m.color, border: `1px solid ${m.border}` }}>
      {m.label}
    </span>
  )
}

// ── What roles can be CREATED by a given actor ─────────────────────────────
function creatableRoles(actorRole) {
  if (actorRole === 'super_admin') return ['super_admin', 'admin', 'editor']
  if (actorRole === 'admin')       return ['editor']
  return []
}

// ── Can actor manage target? ───────────────────────────────────────────────
function canManage(actorRole, targetRole) {
  if (actorRole === 'super_admin') return true
  if (actorRole === 'admin' && targetRole === 'editor') return true
  return false
}

// ── Can actor reset password of target? ───────────────────────────────────
function canResetPassword(actorRole, targetRole, isSelf) {
  if (isSelf) return false // use change-password instead
  if (actorRole === 'super_admin') return true
  if (actorRole === 'admin' && targetRole === 'editor') return true
  return false
}

// ════════════════════════════════════════════════════════════════════════════
// CREATE USER MODAL
// ════════════════════════════════════════════════════════════════════════════
function CreateUserModal({ actorRole, onClose }) {
  const queryClient = useQueryClient()
  const [showPwd, setShowPwd] = useState(false)
  const roles = creatableRoles(actorRole)
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { role: roles[roles.length - 1] || 'editor' }
  })

  const mutation = useMutation({
    mutationFn: (data) => api.post('/admin/admins', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admins'])
      toast.success('User created successfully')
      onClose()
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to create user'),
  })

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-card animate-scale-in">
        <div className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: '1px solid var(--border)' }}>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#ff5f6d,#ffc371)' }}>
              <Users className="w-3.5 h-3.5 text-white" />
            </div>
            <h2 className="font-display font-bold text-base" style={{ color: 'var(--text-primary)' }}>
              Add New User
            </h2>
          </div>
          <button onClick={onClose} className="btn-ghost p-1.5"><X className="w-4 h-4" /></button>
        </div>

        {/* RBAC info strip */}
        <div className="mx-6 mt-4 px-3 py-2.5 rounded-xl flex items-start gap-2.5"
          style={{ background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.15)' }}>
          <Shield className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: '#6d28d9' }} />
          <p className="text-xs" style={{ color: '#5b21b6', lineHeight: 1.5 }}>
            {actorRole === 'super_admin'
              ? 'As Super Admin you can create users of any role.'
              : 'As Admin you can only create Editor accounts.'}
          </p>
        </div>

        <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="p-6 space-y-4">
          <div>
            <label className="label">Full Name *</label>
            <input {...register('name', { required: 'Name is required' })}
              className="input-field" placeholder="Jane Smith" />
            {errors.name && <p className="text-xs mt-1.5" style={{ color: 'var(--accent-red)' }}>{errors.name.message}</p>}
          </div>
          <div>
            <label className="label">Email Address *</label>
            <input {...register('email', { required: 'Email required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' } })}
              type="email" className="input-field" placeholder="jane@example.com" />
            {errors.email && <p className="text-xs mt-1.5" style={{ color: '#ef4444' }}>{errors.email.message}</p>}
          </div>
          <div>
            <label className="label">Password *</label>
            <div className="relative">
              <input {...register('password', { required: 'Password required', minLength: { value: 8, message: 'Min 8 characters' } })}
                type={showPwd ? 'text' : 'password'} className="input-field pr-10" placeholder="Min 8 characters" />
              <button type="button" onClick={() => setShowPwd(!showPwd)}
                className="absolute right-3 top-1/2 -translate-y-1/2 btn-ghost p-1">
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs mt-1.5" style={{ color: '#ef4444' }}>{errors.password.message}</p>}
          </div>
          <div>
            <label className="label">Role *</label>
            <select {...register('role')} className="input-field" disabled={roles.length === 1}>
              {roles.map(r => (
                <option key={r} value={r}>{ROLE_META[r]?.label || r}</option>
              ))}
            </select>
            {roles.length === 1 && (
              <p className="text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>
                Your role only allows creating Editor accounts.
              </p>
            )}
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary flex-1 justify-center">
              {mutation.isPending ? 'Creating…' : 'Create User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ════════════════════════════════════════════════════════════════════════════
// EDIT USER MODAL (name + role + status)
// ════════════════════════════════════════════════════════════════════════════
function EditUserModal({ user, actorRole, actorId, onClose }) {
  const queryClient = useQueryClient()
  const isSelf = user._id === actorId
  const { register, handleSubmit } = useForm({
    defaultValues: { name: user.name, role: user.role }
  })

  const mutation = useMutation({
    mutationFn: (data) => api.put(`/admin/admins/${user._id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admins'])
      toast.success('User updated')
      onClose()
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Update failed'),
  })

  const canChangeRole = actorRole === 'super_admin' && !isSelf
  const availableRoles = canChangeRole ? ['super_admin', 'admin', 'editor'] : [user.role]

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-card animate-scale-in">
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: 'var(--bg-muted)' }}>
              <Pencil className="w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
            </div>
            <h2 className="font-display font-bold text-base" style={{ color: 'var(--text-primary)' }}>
              Edit User
            </h2>
          </div>
          <button onClick={onClose} className="btn-ghost p-1.5"><X className="w-4 h-4" /></button>
        </div>

        <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="p-6 space-y-4">
          {/* User identity (read-only) */}
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl" style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)' }}>
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
              style={{ background: 'linear-gradient(135deg,#ff5f6d,#7c3aed)' }}>
              {user.name?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{user.name}</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{user.email}</p>
            </div>
          </div>

          <div>
            <label className="label">Display Name</label>
            <input {...register('name', { required: true })} className="input-field" />
          </div>

          <div>
            <label className="label">Role</label>
            <select {...register('role')} className="input-field" disabled={!canChangeRole}>
              {availableRoles.map(r => (
                <option key={r} value={r}>{ROLE_META[r]?.label || r}</option>
              ))}
            </select>
            {!canChangeRole && (
              <p className="text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>
                {isSelf ? 'You cannot change your own role.' : 'Only Super Admins can change roles.'}
              </p>
            )}
          </div>

          {/* Email note */}
          <div className="px-3 py-2.5 rounded-xl flex items-start gap-2" style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)' }}>
            <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" style={{ color: '#d97706' }} />
            <p className="text-xs" style={{ color: '#92400e' }}>Email addresses cannot be changed for security reasons.</p>
          </div>

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary flex-1 justify-center">
              {mutation.isPending ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ════════════════════════════════════════════════════════════════════════════
// RESET PASSWORD MODAL
// ════════════════════════════════════════════════════════════════════════════
function ResetPasswordModal({ user, onClose }) {
  const queryClient = useQueryClient()
  const [showPwd, setShowPwd] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm()

  const mutation = useMutation({
    mutationFn: (data) => api.patch(`/admin/admins/${user._id}/reset-password`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admins'])
      toast.success(`Password reset for ${user.name}`)
      onClose()
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Reset failed'),
  })

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-card animate-scale-in">
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
              <Key className="w-3.5 h-3.5" style={{ color: '#dc2626' }} />
            </div>
            <h2 className="font-display font-bold text-base" style={{ color: 'var(--text-primary)' }}>
              Reset Password
            </h2>
          </div>
          <button onClick={onClose} className="btn-ghost p-1.5"><X className="w-4 h-4" /></button>
        </div>

        <div className="px-6 pt-5">
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-4" style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)' }}>
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
              style={{ background: 'linear-gradient(135deg,#ff5f6d,#7c3aed)' }}>
              {user.name?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{user.name}</p>
              <RoleBadge role={user.role} />
            </div>
          </div>

          <div className="px-3 py-2.5 rounded-xl flex items-start gap-2 mb-4"
            style={{ background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.18)' }}>
            <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" style={{ color: '#dc2626' }} />
            <p className="text-xs" style={{ color: '#991b1b', lineHeight: 1.5 }}>
              This user will be signed out of all devices and must log in with the new password.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="px-6 pb-6 space-y-4">
          <div>
            <label className="label">New Password *</label>
            <div className="relative">
              <input {...register('newPassword', { required: 'Required', minLength: { value: 8, message: 'Min 8 characters' } })}
                type={showPwd ? 'text' : 'password'} className="input-field pr-10" placeholder="Min 8 characters" />
              <button type="button" onClick={() => setShowPwd(!showPwd)}
                className="absolute right-3 top-1/2 -translate-y-1/2 btn-ghost p-1">
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.newPassword && <p className="text-xs mt-1.5" style={{ color: '#ef4444' }}>{errors.newPassword.message}</p>}
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={mutation.isPending} className="btn-danger flex-1 justify-center">
              {mutation.isPending ? 'Resetting…' : 'Reset Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ════════════════════════════════════════════════════════════════════════════
// DELETE CONFIRM MODAL
// ════════════════════════════════════════════════════════════════════════════
function DeleteConfirmModal({ user, onClose, onConfirm, isPending }) {
  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="animate-scale-in" style={{ background:'#fff', border:'1px solid var(--border)', borderRadius:'var(--r-xl)', boxShadow:'var(--shadow-xl)', width:'100%', maxWidth:400, overflow:'hidden' }}>
        <div className="p-6 text-center">
          <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center"
            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
            <Trash2 className="w-6 h-6" style={{ color: '#dc2626' }} />
          </div>
          <h3 className="font-display font-bold text-lg mb-2" style={{ color: 'var(--text-primary)' }}>Remove User?</h3>
          <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>
            You are about to permanently remove:
          </p>
          <p className="font-bold text-sm mb-1" style={{ color: 'var(--text-primary)' }}>{user.name}</p>
          <p className="text-xs mb-5" style={{ color: 'var(--text-muted)' }}>{user.email}</p>
          <div className="flex gap-3">
            <button onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button onClick={onConfirm} disabled={isPending} className="btn-danger flex-1 justify-center">
              {isPending ? 'Removing…' : 'Remove User'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ════════════════════════════════════════════════════════════════════════════
// SELF EDIT MODAL (any user — name only)
// ════════════════════════════════════════════════════════════════════════════
function SelfEditModal({ user, onClose }) {
  const queryClient = useQueryClient()
  const { setAdmin } = useAuthStore()
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { name: user.name } })

  const mutation = useMutation({
    mutationFn: (data) => api.patch('/auth/profile', { name: data.name }),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['admins'])
      if (setAdmin) setAdmin(res.data.data)
      toast.success('Display name updated')
      onClose()
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Update failed'),
  })

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-card animate-scale-in">
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
          <h2 className="font-display font-bold text-base" style={{ color: 'var(--text-primary)' }}>Edit Your Profile</h2>
          <button onClick={onClose} className="btn-ghost p-1.5"><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="p-6 space-y-4">
          <div>
            <label className="label">Display Name</label>
            <input {...register('name', { required: 'Name cannot be empty' })} className="input-field" />
            {errors.name && <p className="text-xs mt-1.5" style={{ color: '#ef4444' }}>{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <div>
              <label className="label">Email</label>
              <input value={user.email} className="input-field" disabled />
            </div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Email cannot be changed. Contact a Super Admin if needed.</p>
          </div>
          <div className="px-3 py-2.5 rounded-xl flex items-start gap-2" style={{ background: 'rgba(14,165,233,0.06)', border: '1px solid rgba(14,165,233,0.18)' }}>
            <Shield className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" style={{ color: '#0284c7' }} />
            <p className="text-xs" style={{ color: '#0369a1' }}>To change your password, go to Settings → Change Password.</p>
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary flex-1 justify-center">
              {mutation.isPending ? 'Saving…' : 'Save Name'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ════════════════════════════════════════════════════════════════════════════
export default function AdminUsersPage() {
  const [modal, setModal] = useState(null) // { type, user? }
  const queryClient = useQueryClient()
  const { admin: currentAdmin } = useAuthStore()

  const actorRole = currentAdmin?.role
  const actorId   = currentAdmin?._id

  const { data, isLoading } = useQuery({
    queryKey: ['admins'],
    queryFn: () => api.get('/admin/admins').then(r => r.data),
  })

  const toggleActive = useMutation({
    mutationFn: ({ id, active }) => api.patch(`/admin/admins/${id}/toggle-active`, { isActive: active }),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries(['admins'])
      toast.success(vars.active ? 'User deactivated' : 'User activated')
    },
    onError: err => toast.error(err.response?.data?.error || 'Failed'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/admins/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['admins'])
      toast.success('User removed')
      setModal(null)
    },
    onError: err => toast.error(err.response?.data?.error || 'Failed'),
  })

  const users = data?.data || []
  const canAddUsers = actorRole === 'super_admin' || actorRole === 'admin'

  // RBAC summary cards
  const rbacSummary = [
    {
      role: 'super_admin',
      label: 'Super Admin',
      perms: ['Full system access', 'Add/remove any user', 'Reset any password', 'Change user roles'],
    },
    {
      role: 'admin',
      label: 'Admin',
      perms: ['Manage all content', 'Add/remove Editors', 'Reset Editor passwords'],
    },
    {
      role: 'editor',
      label: 'Editor',
      perms: ['Upload & edit content', 'Update own display name', 'Cannot manage users'],
    },
  ]

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            User Management
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            {actorRole === 'super_admin'
              ? 'Full user control — manage all roles and permissions'
              : actorRole === 'admin'
                ? 'You can manage Editor accounts only'
                : 'Your account details — contact an Admin for changes'}
          </p>
        </div>
        {canAddUsers && (
          <button onClick={() => setModal({ type: 'create' })} className="btn-primary">
            <Plus className="w-4 h-4" /> Add User
          </button>
        )}
      </div>

      {/* RBAC reference cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {rbacSummary.map(({ role, label, perms }) => {
          const m = ROLE_META[role]
          const isMyRole = actorRole === role
          return (
            <div key={role} className="p-4 rounded-2xl"
              style={{
                background: isMyRole ? m.bg : 'var(--bg-elevated)',
                border: `1px solid ${isMyRole ? m.border : 'var(--border)'}`,
                boxShadow: isMyRole ? `0 0 0 2px ${m.border}` : 'var(--shadow-xs)',
              }}>
              <div className="flex items-center gap-2 mb-3">
                <Shield className="w-4 h-4" style={{ color: m.color }} />
                <span className="font-bold text-sm" style={{ color: m.color }}>{label}</span>
                {isMyRole && (
                  <span className="ml-auto text-xs font-bold px-2 py-0.5 rounded-full"
                    style={{ background: m.bg, color: m.color, border: `1px solid ${m.border}` }}>
                    You
                  </span>
                )}
              </div>
              <ul className="space-y-1">
                {perms.map(p => (
                  <li key={p} className="flex items-start gap-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    <Check className="w-3 h-3 flex-shrink-0 mt-0.5" style={{ color: m.color }} />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>

      {/* Users Table */}
      <div className="card">
        <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border)' }}>
          <h2 className="font-display font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
            {actorRole === 'super_admin' ? 'All Users' : 'Editor Accounts'}
          </h2>
          <span className="badge badge-gray">{users.length} user{users.length !== 1 ? 's' : ''}</span>
        </div>

        {isLoading ? (
          <div className="p-6 space-y-3">
            {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
          </div>
        ) : users.length === 0 ? (
          <div className="py-16 text-center">
            <Users className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--text-faint)' }} />
            <p className="font-semibold text-sm" style={{ color: 'var(--text-secondary)' }}>No users found</p>
            {canAddUsers && (
              <button onClick={() => setModal({ type: 'create' })} className="btn-primary mt-4">
                <Plus className="w-4 h-4" /> Add First User
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-subtle)' }}>
                  {['User', 'Role', 'Status', 'Last Login', 'Actions'].map(h => (
                    <th key={h} className="table-cell text-left text-xs font-bold tracking-wider uppercase"
                      style={{ color: 'var(--text-muted)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((user, i) => {
                  const isSelf = user._id === actorId
                  const canEdit    = isSelf || canManage(actorRole, user.role)
                  const canDel     = !isSelf && canManage(actorRole, user.role)
                  const canReset   = canResetPassword(actorRole, user.role, isSelf)
                  const canToggle  = !isSelf && canManage(actorRole, user.role)

                  return (
                    <tr key={user._id}
                      style={{
                        borderBottom: i < users.length - 1 ? '1px solid var(--border)' : 'none',
                        background: isSelf ? 'rgba(255,95,109,0.025)' : 'transparent',
                      }}
                      onMouseEnter={e => { if (!isSelf) e.currentTarget.style.background = 'var(--bg-subtle)' }}
                      onMouseLeave={e => { e.currentTarget.style.background = isSelf ? 'rgba(255,95,109,0.025)' : 'transparent' }}>

                      {/* User */}
                      <td className="table-cell">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                            style={{ background: 'linear-gradient(135deg,#ff5f6d,#7c3aed)' }}>
                            {user.name?.charAt(0)?.toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-semibold flex items-center gap-1.5" style={{ color: 'var(--text-primary)' }}>
                              {user.name}
                              {isSelf && (
                                <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                                  style={{ background: 'rgba(255,95,109,0.1)', color: '#e04455', border: '1px solid rgba(255,95,109,0.2)' }}>
                                  you
                                </span>
                              )}
                            </p>
                            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{user.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="table-cell"><RoleBadge role={user.role} /></td>

                      {/* Status */}
                      <td className="table-cell">
                        <span className={`badge ${user.isActive ? 'badge-green' : 'badge-red'}`}>
                          {user.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      {/* Last Login */}
                      <td className="table-cell text-xs" style={{ color: 'var(--text-muted)' }}>
                        {user.lastLogin
                          ? formatDistanceToNow(new Date(user.lastLogin), { addSuffix: true })
                          : 'Never'}
                      </td>

                      {/* Actions */}
                      <td className="table-cell">
                        <div className="flex items-center gap-1">
                          {/* Edit (name / role) */}
                          {canEdit && (
                            <button
                              onClick={() => setModal({ type: isSelf ? 'selfEdit' : 'edit', user })}
                              className="p-1.5 rounded-lg transition-all"
                              title={isSelf ? 'Edit your profile' : 'Edit user'}
                              style={{ color: 'var(--text-muted)' }}
                              onMouseEnter={e => { e.currentTarget.style.color = '#0284c7'; e.currentTarget.style.background = 'rgba(14,165,233,0.08)' }}
                              onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'transparent' }}>
                              <Pencil className="w-4 h-4" />
                            </button>
                          )}

                          {/* Reset password */}
                          {canReset && (
                            <button
                              onClick={() => setModal({ type: 'resetPwd', user })}
                              className="p-1.5 rounded-lg transition-all"
                              title="Reset password"
                              style={{ color: 'var(--text-muted)' }}
                              onMouseEnter={e => { e.currentTarget.style.color = '#d97706'; e.currentTarget.style.background = 'rgba(245,158,11,0.08)' }}
                              onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'transparent' }}>
                              <Key className="w-4 h-4" />
                            </button>
                          )}

                          {/* Toggle active */}
                          {canToggle && (
                            <button
                              onClick={() => toggleActive.mutate({ id: user._id, active: user.isActive })}
                              className="p-1.5 rounded-lg transition-all"
                              title={user.isActive ? 'Deactivate' : 'Activate'}
                              style={{ color: 'var(--text-muted)' }}
                              onMouseEnter={e => { e.currentTarget.style.color = user.isActive ? '#dc2626' : '#059669'; e.currentTarget.style.background = user.isActive ? 'rgba(239,68,68,0.08)' : 'rgba(16,185,129,0.08)' }}
                              onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'transparent' }}>
                              {user.isActive ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                            </button>
                          )}

                          {/* Delete */}
                          {canDel && (
                            <button
                              onClick={() => setModal({ type: 'delete', user })}
                              className="p-1.5 rounded-lg transition-all"
                              title="Remove user"
                              style={{ color: 'var(--text-muted)' }}
                              onMouseEnter={e => { e.currentTarget.style.color = '#dc2626'; e.currentTarget.style.background = 'rgba(239,68,68,0.08)' }}
                              onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'transparent' }}>
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      {modal?.type === 'create'   && <CreateUserModal    actorRole={actorRole} onClose={() => setModal(null)} />}
      {modal?.type === 'edit'     && <EditUserModal       user={modal.user} actorRole={actorRole} actorId={actorId} onClose={() => setModal(null)} />}
      {modal?.type === 'selfEdit' && <SelfEditModal       user={modal.user} onClose={() => setModal(null)} />}
      {modal?.type === 'resetPwd' && <ResetPasswordModal  user={modal.user} onClose={() => setModal(null)} />}
      {modal?.type === 'delete'   && (
        <DeleteConfirmModal
          user={modal.user}
          onClose={() => setModal(null)}
          onConfirm={() => deleteMutation.mutate(modal.user._id)}
          isPending={deleteMutation.isPending}
        />
      )}
    </div>
  )
}
