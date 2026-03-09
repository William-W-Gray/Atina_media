import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import {
  LayoutDashboard, Music, Video, FileText, Users, Settings,
  LogOut, Menu, X, Zap, Bell, ChevronDown
} from 'lucide-react'
import clsx from 'clsx'
import useAuthStore from '../../store/authStore'
import toast from 'react-hot-toast'

const navItems = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/music',     icon: Music,            label: 'Music'     },
  { to: '/admin/videos',    icon: Video,            label: 'Videos'    },
  { to: '/admin/blog',      icon: FileText,         label: 'Blog'      },
  { to: '/admin/users',     icon: Users,            label: 'Admins'    },
  { to: '/admin/settings',  icon: Settings,         label: 'Settings'  },
]

const sidebarStyle = {
  background: 'linear-gradient(180deg, rgba(13,15,28,0.98) 0%, rgba(7,8,15,0.98) 100%)',
  backdropFilter: 'blur(32px)',
  WebkitBackdropFilter: 'blur(32px)',
  borderRight: '1px solid rgba(255,255,255,0.07)',
  boxShadow: '4px 0 40px rgba(0,0,0,0.4)',
}

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const { admin, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    toast.success('Logged out')
    navigate('/admin/login')
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center animate-pulse-glow"
            style={{ background: 'linear-gradient(135deg,#ff5f6d,#ffc371)', boxShadow: '0 4px 14px rgba(255,95,109,0.4), inset 0 1px 0 rgba(255,255,255,0.25)' }}>
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-display font-bold text-sm">MediaVault</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Admin Panel</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => clsx('sidebar-link', isActive && 'active')}
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Profile strip */}
      <div className="p-4" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
            style={{ background: 'linear-gradient(135deg,#ff5f6d,#8b5cf6)' }}>
            {admin?.name?.charAt(0)?.toUpperCase() || 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold truncate">{admin?.name}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }} className="truncate">{admin?.role}</div>
          </div>
          <button onClick={handleLogout} className="btn-ghost p-1.5" title="Logout"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={e => e.currentTarget.style.color = '#f87171'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg-deep)' }}>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 fixed inset-y-0 left-0 z-40" style={sidebarStyle}>
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-64 flex flex-col animate-slide-up" style={sidebarStyle}>
            <button onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg btn-ghost">
              <X className="w-4 h-4" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">

        {/* Topbar */}
        <header
          className="sticky top-0 z-30 px-5 sm:px-7 h-16 flex items-center justify-between"
          style={{
            background: 'rgba(7,8,15,0.85)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            borderBottom: '1px solid rgba(255,255,255,0.07)',
          }}
        >
          <div className="flex items-center gap-3">
            <button className="lg:hidden p-2 rounded-xl btn-ghost" onClick={() => setSidebarOpen(true)}>
              <Menu className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button className="p-2 rounded-xl btn-ghost relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full"
                style={{ background: '#ff5f6d', boxShadow: '0 0 6px rgba(255,95,109,0.8)' }}></span>
            </button>

            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl transition-all"
                style={{ background: profileOpen ? 'rgba(255,255,255,0.06)' : 'transparent' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                onMouseLeave={e => e.currentTarget.style.background = profileOpen ? 'rgba(255,255,255,0.06)' : 'transparent'}
              >
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
                  style={{ background: 'linear-gradient(135deg,#ff5f6d,#8b5cf6)' }}>
                  {admin?.name?.charAt(0)?.toUpperCase()}
                </div>
                <span className="hidden sm:block text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  {admin?.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-1 w-48 animate-scale-in overflow-hidden z-50"
                  style={{
                    background: 'rgba(13,15,28,0.97)',
                    backdropFilter: 'blur(24px)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 'var(--radius-md)',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.7)',
                  }}>
                  <div className="px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                    <div className="text-sm font-semibold">{admin?.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{admin?.email}</div>
                  </div>
                  <div className="p-1">
                    <NavLink to="/admin/settings" className="btn-ghost w-full text-sm" onClick={() => setProfileOpen(false)}>
                      <Settings className="w-4 h-4" /> Settings
                    </NavLink>
                    <button onClick={handleLogout} className="btn-ghost w-full text-sm"
                      style={{ color: '#f87171' }}>
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-7">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
