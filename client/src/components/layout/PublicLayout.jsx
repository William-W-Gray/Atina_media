import { Outlet, Link, NavLink, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { Music, Video, FileText, Menu, X, Zap, Search } from 'lucide-react'
import clsx from 'clsx'

export default function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled]     = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navLinks = [
    { to: '/music',  label: 'Music',  icon: Music  },
    { to: '/videos', label: 'Videos', icon: Video  },
    { to: '/blog',   label: 'Blog',   icon: FileText },
  ]

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-deep)' }}>

      {/* ── Navbar ─────────────────────────────────────────────────────── */}
      <header
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
        style={scrolled ? {
          background: 'rgba(7, 8, 15, 0.72)',
          backdropFilter: 'blur(28px) saturate(180%)',
          WebkitBackdropFilter: 'blur(28px) saturate(180%)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
        } : {}}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 group">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-105"
                style={{
                  background: 'linear-gradient(135deg, #ff5f6d, #ffc371)',
                  boxShadow: '0 4px 14px rgba(255,95,109,0.4), inset 0 1px 0 rgba(255,255,255,0.25)',
                }}
              >
                <Zap className="w-4 h-4 text-white" />
              </div>
              <span className="font-display text-lg font-bold tracking-tight">
                Media<span className="gradient-text">Vault</span>
              </span>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) => clsx(
                    'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200',
                    isActive
                      ? 'text-coral-light'
                      : 'text-white/50 hover:text-white/90 hover:bg-white/5'
                  )}
                  style={({ isActive }) => isActive ? {
                    background: 'linear-gradient(135deg, rgba(255,95,109,0.14), rgba(255,195,113,0.06))',
                    border: '1px solid rgba(255,95,109,0.22)',
                    boxShadow: '0 4px 12px rgba(255,95,109,0.12), inset 0 1px 0 rgba(255,255,255,0.08)',
                  } : {}}
                >
                  <Icon className="w-3.5 h-3.5" />{label}
                </NavLink>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 rounded-xl text-white/40 hover:text-white hover:bg-white/6 transition-all"
              >
                <Search className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} />
              </button>
              <Link to="/admin/login" className="hidden sm:flex btn-secondary text-sm py-2 px-4">
                Admin
              </Link>
              <button
                className="md:hidden p-2 rounded-xl text-white/40 hover:text-white hover:bg-white/6"
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Search bar */}
          {searchOpen && (
            <div className="pb-3 animate-slide-down">
              <form onSubmit={e => {
                e.preventDefault()
                const q = e.target.search.value
                if (q) { navigate(`/music?search=${q}`); setSearchOpen(false) }
              }}>
                <input
                  name="search"
                  autoFocus
                  className="input-field text-sm"
                  placeholder="Search music, videos, blog posts…"
                />
              </form>
            </div>
          )}
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div
            className="md:hidden border-t animate-slide-down"
            style={{
              background: 'rgba(7,8,15,0.94)',
              backdropFilter: 'blur(32px)',
              borderColor: 'rgba(255,255,255,0.08)',
            }}
          >
            <div className="px-5 py-3 space-y-1">
              {navLinks.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) => clsx(
                    'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all',
                    isActive ? 'sidebar-link active' : 'sidebar-link'
                  )}
                >
                  <Icon className="w-4 h-4" />{label}
                </NavLink>
              ))}
              <div className="pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                <Link to="/admin/login" className="btn-secondary w-full justify-center text-sm mt-2">
                  Admin Panel
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ── Page ───────────────────────────────────────────────────────── */}
      <main className="pt-16">
        <Outlet />
      </main>

      {/* ── Footer ─────────────────────────────────────────────────────── */}
      <footer style={{ borderTop: '1px solid rgba(255,255,255,0.06)', marginTop: '6rem' }}>
        <div
          className="py-14 px-5 sm:px-8 max-w-7xl mx-auto"
          style={{ background: 'rgba(255,255,255,0.015)' }}
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <Link to="/" className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg,#ff5f6d,#ffc371)', boxShadow: '0 4px 14px rgba(255,95,109,0.35)' }}>
                  <Zap className="w-4 h-4 text-white" />
                </div>
                <span className="font-display text-lg font-bold">Media<span className="gradient-text">Vault</span></span>
              </Link>
              <p style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.7, maxWidth: 280 }}>
                Your ultimate destination for music, videos, and stories. Discover, stream, and download.
              </p>
            </div>

            {[
              { heading: 'Content', links: navLinks.map(n => ({ to: n.to, label: n.label })) },
              { heading: 'Admin', links: [{ to: '/admin/login', label: 'Login' }, { to: '/admin/dashboard', label: 'Dashboard' }] },
            ].map(({ heading, links }) => (
              <div key={heading}>
                <h4 style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 14 }}>
                  {heading}
                </h4>
                <div className="space-y-2">
                  {links.map(({ to, label }) => (
                    <Link key={to} to={to}
                      className="block text-sm transition-colors"
                      style={{ color: 'var(--text-secondary)' }}
                      onMouseEnter={e => e.target.style.color = '#ff8a94'}
                      onMouseLeave={e => e.target.style.color = 'var(--text-secondary)'}
                    >
                      {label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3"
            style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>
              © {new Date().getFullYear()} MediaVault. All rights reserved.
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: 11 }}>
              React · Node.js · MongoDB · Supabase · Cloudflare
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
