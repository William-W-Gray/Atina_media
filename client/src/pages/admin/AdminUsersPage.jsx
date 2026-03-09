// AdminUsersPage.jsx
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, Shield, UserCheck, UserX, Users } from 'lucide-react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { formatDistanceToNow } from 'date-fns'
import api from '../../services/api'
import useAuthStore from '../../store/authStore'

function CreateAdminModal({ onClose }) {
  const queryClient = useQueryClient()
  const { register, handleSubmit, formState: { errors } } = useForm()

  const mutation = useMutation({
    mutationFn: (data) => api.post('/admin/admins', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admins'])
      toast.success('Admin created!')
      onClose()
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed to create admin')
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-dark-900 border border-dark-700 rounded-2xl w-full max-w-md animate-scale-in">
        <div className="flex items-center justify-between p-6 border-b border-dark-700">
          <h2 className="font-display font-bold text-lg">Add Admin User</h2>
          <button onClick={onClose} className="text-dark-400 hover:text-white text-2xl leading-none">×</button>
        </div>
        <form onSubmit={handleSubmit(data => mutation.mutate(data))} className="p-6 space-y-4">
          <div>
            <label className="label">Full Name *</label>
            <input {...register('name', { required: true })} className="input-field" placeholder="John Doe" />
          </div>
          <div>
            <label className="label">Email Address *</label>
            <input {...register('email', { required: true })} type="email" className="input-field" placeholder="john@example.com" />
          </div>
          <div>
            <label className="label">Password *</label>
            <input {...register('password', { required: true, minLength: 8 })} type="password" className="input-field" placeholder="Min 8 characters" />
          </div>
          <div>
            <label className="label">Role</label>
            <select {...register('role')} className="input-field">
              <option value="admin">Admin</option>
              <option value="editor">Editor</option>
              <option value="super_admin">Super Admin</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary flex-1 justify-center">
              {mutation.isPending ? 'Creating...' : 'Create Admin'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function AdminUsersPage() {
  const [showModal, setShowModal] = useState(false)
  const queryClient = useQueryClient()
  const { admin: currentAdmin } = useAuthStore()

  const { data, isLoading } = useQuery({
    queryKey: ['admins'],
    queryFn: () => api.get('/admin/admins').then(r => r.data)
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/admins/${id}`),
    onSuccess: () => { queryClient.invalidateQueries(['admins']); toast.success('Admin removed') },
    onError: (err) => toast.error(err.response?.data?.error || 'Failed')
  })

  const toggleActive = useMutation({
    mutationFn: ({ id, isActive }) => api.put(`/admin/admins/${id}`, { isActive: !isActive }),
    onSuccess: () => queryClient.invalidateQueries(['admins']),
  })

  const admins = data?.data || []
  const isSuperAdmin = currentAdmin?.role === 'super_admin'

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold">Admin Users</h1>
          <p className="text-dark-400 text-sm mt-1">{admins.length} admins total</p>
        </div>
        {isSuperAdmin && (
          <button onClick={() => setShowModal(true)} className="btn-primary">
            <Plus className="w-4 h-4" /> Add Admin
          </button>
        )}
      </div>

      {!isSuperAdmin && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 flex items-center gap-3">
          <Shield className="w-5 h-5 text-amber-400 flex-shrink-0" />
          <p className="text-amber-200 text-sm">Only Super Admins can manage other admin accounts.</p>
        </div>
      )}

      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="p-8 space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="skeleton h-16 rounded-xl"></div>)}</div>
        ) : admins.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-12 h-12 text-dark-600 mx-auto mb-3" />
            <p className="text-dark-400">No admins found</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-700">
                <th className="table-cell text-left text-xs uppercase tracking-wider text-dark-400 font-semibold">Admin</th>
                <th className="table-cell text-left text-xs uppercase tracking-wider text-dark-400 font-semibold hidden md:table-cell">Role</th>
                <th className="table-cell text-left text-xs uppercase tracking-wider text-dark-400 font-semibold hidden sm:table-cell">Last Login</th>
                <th className="table-cell text-left text-xs uppercase tracking-wider text-dark-400 font-semibold">Status</th>
                {isSuperAdmin && <th className="table-cell text-right text-xs uppercase tracking-wider text-dark-400 font-semibold">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-800">
              {admins.map(admin => (
                <tr key={admin._id} className="hover:bg-dark-800/30">
                  <td className="table-cell">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-purple-500 flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
                        {admin.name?.charAt(0)?.toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">
                          {admin.name}
                          {admin._id === currentAdmin?._id && <span className="ml-2 text-xs text-brand-400">(you)</span>}
                        </p>
                        <p className="text-xs text-dark-400">{admin.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-cell hidden md:table-cell">
                    <span className={`badge ${admin.role === 'super_admin' ? 'badge-red' : admin.role === 'editor' ? 'badge-blue' : 'badge-purple'}`}>
                      {admin.role}
                    </span>
                  </td>
                  <td className="table-cell hidden sm:table-cell text-xs text-dark-400">
                    {admin.lastLogin ? formatDistanceToNow(new Date(admin.lastLogin), { addSuffix: true }) : 'Never'}
                  </td>
                  <td className="table-cell">
                    <span className={admin.isActive ? 'badge-green' : 'badge-red'}>{admin.isActive ? 'Active' : 'Inactive'}</span>
                  </td>
                  {isSuperAdmin && (
                    <td className="table-cell">
                      <div className="flex items-center justify-end gap-1">
                        {admin._id !== currentAdmin?._id && (
                          <>
                            <button onClick={() => toggleActive.mutate({ id: admin._id, isActive: admin.isActive })} className="p-1.5 rounded-lg text-dark-400 hover:text-white hover:bg-dark-700">
                              {admin.isActive ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                            </button>
                            <button onClick={() => window.confirm('Remove this admin?') && deleteMutation.mutate(admin._id)} className="p-1.5 rounded-lg text-dark-400 hover:text-red-400 hover:bg-red-500/10">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && <CreateAdminModal onClose={() => setShowModal(false)} />}
    </div>
  )
}

export default AdminUsersPage
