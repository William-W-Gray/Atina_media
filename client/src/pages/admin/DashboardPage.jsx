import { useQuery } from '@tanstack/react-query'
import { Music, Video, FileText, Download, Play, Eye, TrendingUp, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import api from '../../services/api'
import useAuthStore from '../../store/authStore'

/* ── Glass stat card ────────────────────────────────────────────────────────── */
function StatCard({ title, value, subtitle, icon: Icon, gradient, glow }) {
  return (
    <div
      className="p-5 transition-all duration-300"
      style={{
        background: 'linear-gradient(145deg, rgba(255,255,255,0.075) 0%, rgba(255,255,255,0.025) 100%)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        border: '1px solid rgba(255,255,255,0.10)',
        borderTopColor: 'rgba(255,255,255,0.18)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: `0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.10)`,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-2px)'
        e.currentTarget.style.boxShadow = `0 16px 48px rgba(0,0,0,0.55), ${glow}, inset 0 1px 0 rgba(255,255,255,0.14)`
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = ''
        e.currentTarget.style.boxShadow = `0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.10)`
      }}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>{title}</p>
          <p className="font-display font-bold text-white mt-1" style={{ fontSize: 32 }}>
            {value?.toLocaleString() ?? '0'}
          </p>
        </div>
        <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: gradient, boxShadow: `0 4px 14px ${glow.replace('0 0 40px ', '').split(',')[0]}` }}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
      {subtitle && (
        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{subtitle}</p>
      )}
    </div>
  )
}

function ContentRow({ item, type }) {
  const emoji = type === 'music' ? '🎵' : type === 'video' ? '🎬' : '📝'
  const count  = item.playCount ?? item.viewCount ?? 0
  const unit   = type === 'music' ? 'plays' : 'views'
  return (
    <div className="flex items-center gap-3 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
      <span className="text-lg flex-shrink-0">{emoji}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{item.title}</p>
        {item.artist && <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.artist}</p>}
      </div>
      <div className="text-right flex-shrink-0">
        <p className="text-sm font-bold text-white">{count.toLocaleString()}</p>
        <p style={{ fontSize: 10, color: 'var(--text-muted)' }}>{unit}</p>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { admin } = useAuthStore()

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => api.get('/stats/dashboard').then(r => r.data.data),
    refetchInterval: 60000,
  })

  const ov = data?.overview
  const tc = data?.topContent
  const rc = data?.recent

  const sectionCard = {
    background: 'linear-gradient(145deg, rgba(255,255,255,0.055) 0%, rgba(255,255,255,0.018) 100%)',
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    border: '1px solid rgba(255,255,255,0.09)',
    borderTopColor: 'rgba(255,255,255,0.16)',
    borderRadius: 'var(--radius-lg)',
    boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)',
  }

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="skeleton h-8 rounded-xl w-64" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">
            Welcome back, <span className="gradient-text">{admin?.name?.split(' ')[0]} 👋</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
            Here's what's happening on your platform
          </p>
        </div>
        <Link to="/admin/music" className="btn-secondary text-sm hidden sm:flex">
          <Plus className="w-4 h-4" /> Add Content
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Tracks"   value={ov?.music?.total}   subtitle={`${ov?.music?.published ?? 0} published`}   icon={Music}     gradient="linear-gradient(135deg,#ff5f6d,#ffc371)" glow="0 0 40px rgba(255,95,109,0.3)" />
        <StatCard title="Total Videos"   value={ov?.videos?.total}  subtitle={`${ov?.videos?.published ?? 0} published`}  icon={Video}     gradient="linear-gradient(135deg,#8b5cf6,#22d3ee)" glow="0 0 40px rgba(139,92,246,0.3)" />
        <StatCard title="Blog Posts"     value={ov?.blog?.total}    subtitle={`${ov?.blog?.published ?? 0} published`}    icon={FileText}  gradient="linear-gradient(135deg,#3b82f6,#60a5fa)" glow="0 0 40px rgba(59,130,246,0.3)" />
        <StatCard title="Music Plays"    value={ov?.engagement?.totalMusicPlays}   subtitle="All time"  icon={Play}     gradient="linear-gradient(135deg,#34d399,#10b981)" glow="0 0 40px rgba(52,211,153,0.3)" />
        <StatCard title="Downloads"      value={ov?.engagement?.totalMusicDownloads} subtitle="Music"   icon={Download} gradient="linear-gradient(135deg,#f59e0b,#fbbf24)" glow="0 0 40px rgba(245,158,11,0.3)" />
        <StatCard title="Video Views"    value={ov?.engagement?.totalVideoViews}   subtitle="All time"  icon={Eye}      gradient="linear-gradient(135deg,#06b6d4,#22d3ee)" glow="0 0 40px rgba(6,182,212,0.3)" />
        <StatCard title="Drafts"         value={(ov?.music?.drafts??0)+(ov?.videos?.drafts??0)+(ov?.blog?.drafts??0)} subtitle="Unpublished" icon={FileText} gradient="linear-gradient(135deg,#475569,#64748b)" glow="0 0 40px rgba(71,85,105,0.2)" />
        <StatCard title="Total Content"  value={(ov?.music?.total??0)+(ov?.videos?.total??0)+(ov?.blog?.total??0)} subtitle="All types" icon={TrendingUp} gradient="linear-gradient(135deg,#6366f1,#8b5cf6)" glow="0 0 40px rgba(99,102,241,0.3)" />
      </div>

      {/* Top content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {[
          { label: 'Top Music', key: 'music', to: '/admin/music', items: tc?.music },
          { label: 'Top Videos', key: 'video', to: '/admin/videos', items: tc?.videos },
        ].map(({ label, key, to, items }) => (
          <div key={key} className="p-5" style={sectionCard}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display font-bold">{label}</h2>
              <Link to={to} style={{ fontSize: 12, color: '#ff8a94' }}
                onMouseEnter={e => e.target.style.color = '#ffc371'}
                onMouseLeave={e => e.target.style.color = '#ff8a94'}>
                View all →
              </Link>
            </div>
            {items?.length
              ? items.map(i => <ContentRow key={i._id} item={i} type={key} />)
              : <p style={{ fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', padding: '16px 0' }}>No content yet</p>
            }
          </div>
        ))}
      </div>

      {/* Recent activity */}
      <div className="p-5" style={sectionCard}>
        <h2 className="font-display font-bold mb-4">Recent Activity</h2>
        <div>
          {[
            ...(rc?.music  ?? []).map(m => ({ ...m, type: 'music'  })),
            ...(rc?.videos ?? []).map(v => ({ ...v, type: 'video'  })),
            ...(rc?.posts  ?? []).map(p => ({ ...p, type: 'blog'   })),
          ]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 8)
          .map(item => (
            <div key={item._id} className="flex items-center gap-3 py-3"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <span className="text-base">
                {item.type === 'music' ? '🎵' : item.type === 'video' ? '🎬' : '📝'}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{item.title}</p>
                <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                </p>
              </div>
              <span className={item.isPublished ? 'badge badge-green' : 'badge badge-yellow'}>
                {item.isPublished ? 'Published' : 'Draft'}
              </span>
            </div>
          ))}
          {!rc?.music?.length && !rc?.videos?.length && !rc?.posts?.length && (
            <p style={{ fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', padding: '24px 0' }}>
              No content yet. Start adding!
            </p>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { to: '/admin/music',  emoji: '🎵', label: 'Upload Music',  desc: 'Add new tracks',         grad: 'rgba(255,95,109,0.12)',    border: 'rgba(255,95,109,0.18)' },
          { to: '/admin/videos', emoji: '🎬', label: 'Add Video',    desc: 'Upload or embed',        grad: 'rgba(139,92,246,0.12)',   border: 'rgba(139,92,246,0.18)' },
          { to: '/admin/blog',   emoji: '📝', label: 'Write Post',   desc: 'Create blog content',    grad: 'rgba(59,130,246,0.12)',   border: 'rgba(59,130,246,0.18)' },
        ].map(({ to, emoji, label, desc, grad, border }) => (
          <Link
            key={to}
            to={to}
            className="p-5 transition-all duration-300 cursor-pointer block"
            style={{
              background: `linear-gradient(145deg, ${grad}, transparent)`,
              backdropFilter: 'blur(20px)',
              border: `1px solid ${border}`,
              borderTopColor: 'rgba(255,255,255,0.10)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: `0 4px 20px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.07)`,
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px) scale(1.01)'; e.currentTarget.style.boxShadow = `0 12px 36px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.10)` }}
            onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = `0 4px 20px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.07)` }}
          >
            <div className="text-2xl mb-2">{emoji}</div>
            <div className="font-semibold text-sm text-white">{label}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{desc}</div>
          </Link>
        ))}
      </div>
    </div>
  )
}
