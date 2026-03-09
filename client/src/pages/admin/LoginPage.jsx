import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff, Zap, Lock, Mail, Shield } from 'lucide-react'
import toast from 'react-hot-toast'
import useAuthStore from '../../store/authStore'

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const { login, isLoading } = useAuthStore()
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors } } = useForm()

  const onSubmit = async (data) => {
    try {
      await login(data.email, data.password)
      toast.success('Welcome back!')
      navigate('/admin/dashboard')
    } catch (error) {
      toast.error(error.response?.data?.error || 'Login failed. Please try again.')
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: 'var(--bg-deep)' }}
    >
      {/* Ambient blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div style={{
          position: 'absolute', top: '20%', left: '15%',
          width: 500, height: 500,
          background: 'radial-gradient(circle, rgba(255,95,109,0.1) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }}/>
        <div style={{
          position: 'absolute', bottom: '15%', right: '15%',
          width: 400, height: 400,
          background: 'radial-gradient(circle, rgba(139,92,246,0.09) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }}/>
        {/* Glass reflective orb */}
        <div style={{
          position: 'absolute', top: '10%', right: '25%',
          width: 120, height: 120,
          borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 35%, rgba(255,255,255,0.04), rgba(255,255,255,0.01) 60%, transparent)',
          border: '1px solid rgba(255,255,255,0.06)',
          boxShadow: 'inset 0 2px 8px rgba(255,255,255,0.04)',
        }}/>
        <div style={{
          position: 'absolute', bottom: '25%', left: '20%',
          width: 80, height: 80,
          borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 35%, rgba(255,195,113,0.06), transparent 60%)',
          border: '1px solid rgba(255,195,113,0.08)',
        }}/>
      </div>

      <div className="w-full max-w-md relative z-10 animate-fade-in">
        {/* Glass card */}
        <div
          className="p-8"
          style={{
            background: 'linear-gradient(145deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 50%, rgba(255,255,255,0.01) 100%)',
            backdropFilter: 'blur(40px) saturate(200%)',
            WebkitBackdropFilter: 'blur(40px) saturate(200%)',
            border: '1px solid rgba(255,255,255,0.13)',
            borderTopColor: 'rgba(255,255,255,0.24)',
            borderLeftColor: 'rgba(255,255,255,0.16)',
            borderRadius: 'var(--radius-xl)',
            boxShadow: '0 32px 80px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.12), inset 0 -1px 0 rgba(0,0,0,0.2)',
          }}
        >
          {/* Header */}
          <div className="text-center mb-8">
            <div
              className="inline-flex w-16 h-16 items-center justify-center mb-5 animate-pulse-glow"
              style={{
                background: 'linear-gradient(135deg, #ff5f6d, #ffc371)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: '0 8px 28px rgba(255,95,109,0.45), inset 0 1px 0 rgba(255,255,255,0.25), inset 0 -1px 0 rgba(0,0,0,0.2)',
              }}
            >
              <Zap className="w-7 h-7 text-white" />
            </div>
            <h1 className="font-display text-2xl font-bold mb-1">
              Media<span className="gradient-text">Vault</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Sign in to your admin panel</p>
          </div>

          {/* Security note */}
          <div className="flex items-center gap-2.5 mb-6 px-4 py-3 rounded-xl"
            style={{
              background: 'rgba(255,95,109,0.06)',
              border: '1px solid rgba(255,95,109,0.15)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.04)',
            }}>
            <Shield className="w-4 h-4 flex-shrink-0" style={{ color: '#ff8a94' }} />
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              Secure admin access. Authorized personnel only.
            </span>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="label">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4"
                  style={{ color: 'var(--text-muted)' }} />
                <input
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email format' }
                  })}
                  type="email"
                  className="input-field pl-10"
                  placeholder="admin@example.com"
                />
              </div>
              {errors.email && <p style={{ color: '#f87171', fontSize: 12, marginTop: 6 }}>{errors.email.message}</p>}
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4"
                  style={{ color: 'var(--text-muted)' }} />
                <input
                  {...register('password', { required: 'Password is required' })}
                  type={showPassword ? 'text' : 'password'}
                  className="input-field pl-10 pr-11"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: 'var(--text-muted)' }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--text-secondary)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p style={{ color: '#f87171', fontSize: 12, marginTop: 6 }}>{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full justify-center mt-2"
              style={{ width: '100%' }}
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in…
                </>
              ) : (
                <><Lock className="w-4 h-4" /> Sign in to Admin Panel</>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <a href="/" style={{ fontSize: 12, color: 'var(--text-muted)' }}
              onMouseEnter={e => e.target.style.color = '#ff8a94'}
              onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}>
              ← Back to website
            </a>
          </div>
        </div>

        <p className="mt-4 text-center" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
          First time? Use{' '}
          <code style={{
            background: 'rgba(255,255,255,0.07)',
            border: '1px solid rgba(255,255,255,0.1)',
            padding: '2px 7px',
            borderRadius: 6,
            color: '#ff8a94',
            fontFamily: 'JetBrains Mono, monospace',
          }}>/api/auth/setup</code>{' '}
          to create your admin account
        </p>
      </div>
    </div>
  )
}
