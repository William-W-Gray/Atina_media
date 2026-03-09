import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Music, Video, FileText, Play, Download, ArrowRight, Zap, TrendingUp } from 'lucide-react'
import api from '../../services/api'

/* ── Shared glass card style ─────────────────────────────────────────────────── */
const glassCard = {
  background: 'linear-gradient(145deg, rgba(255,255,255,0.075) 0%, rgba(255,255,255,0.025) 100%)',
  backdropFilter: 'blur(24px)',
  WebkitBackdropFilter: 'blur(24px)',
  border: '1px solid rgba(255,255,255,0.10)',
  borderTopColor: 'rgba(255,255,255,0.20)',
  borderRadius: 22,
  boxShadow: '0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.10)',
  transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)',
  overflow: 'hidden',
}

function MusicCard({ track }) {
  return (
    <Link to={`/music/${track._id}`}>
      <div
        className="flex items-center gap-4 p-4 group cursor-pointer"
        style={glassCard}
        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 16px 48px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,95,109,0.15), inset 0 1px 0 rgba(255,255,255,0.14)' }}
        onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.10)' }}
      >
        <div className="w-12 h-12 rounded-xl flex-shrink-0 overflow-hidden relative"
          style={{ border: '1px solid rgba(255,255,255,0.1)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.1)' }}>
          {track.coverImage?.url
            ? <img src={track.coverImage.url} alt={track.title} className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, rgba(255,95,109,0.2), rgba(255,195,113,0.1))' }}>
                <Music className="w-5 h-5" style={{ color: '#ff8a94' }} />
              </div>
          }
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ background: 'rgba(0,0,0,0.5)' }}>
            <Play className="w-4 h-4 text-white" fill="white" />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm truncate text-white">{track.title}</p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{track.artist}</p>
        </div>
        <div className="flex items-center gap-1 text-xs flex-shrink-0" style={{ color: 'var(--text-muted)' }}>
          <Play className="w-3 h-3" />
          <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{(track.playCount || 0).toLocaleString()}</span>
        </div>
      </div>
    </Link>
  )
}

function VideoCard({ video }) {
  return (
    <Link to={`/videos/${video._id}`}>
      <div
        style={{ ...glassCard, padding: 0 }}
        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 20px 56px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.14)' }}
        onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.10)' }}
      >
        <div className="aspect-video relative overflow-hidden">
          {video.thumbnail?.url
            ? <img src={video.thumbnail.url} alt={video.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
            : <div className="w-full h-full flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.12), rgba(34,211,238,0.06))' }}>
                <Video className="w-10 h-10" style={{ color: 'rgba(255,255,255,0.2)' }} />
              </div>
          }
          <div className="absolute inset-0 flex items-center justify-center"
            style={{ background: 'rgba(0,0,0,0)', transition: 'background 0.3s' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,0,0,0.4)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,0,0,0)'}
          >
            <div className="w-14 h-14 rounded-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
              style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.2)' }}>
              <Play className="w-6 h-6 text-white ml-0.5" fill="white" />
            </div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 px-3 py-2"
            style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)' }}>
            <span className="badge badge-purple" style={{ fontSize: 10 }}>{video.category?.replace('_', ' ')}</span>
          </div>
        </div>
        <div className="p-4">
          <p className="font-semibold text-sm text-white line-clamp-2 mb-2">{video.title}</p>
          <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
            <TrendingUp className="w-3 h-3" /> {(video.viewCount || 0).toLocaleString()} views
          </span>
        </div>
      </div>
    </Link>
  )
}

function BlogCard({ post }) {
  return (
    <Link to={`/blog/${post.slug}`}>
      <div
        style={{ ...glassCard, padding: 0, display: 'flex', flexDirection: 'column' }}
        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 20px 56px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.14)' }}
        onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.10)' }}
      >
        <div className="h-44 overflow-hidden">
          {post.coverImage?.url
            ? <img src={post.coverImage.url} alt={post.title} className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.12), rgba(99,102,241,0.06))' }}>
                <FileText className="w-10 h-10" style={{ color: 'rgba(255,255,255,0.15)' }} />
              </div>
          }
        </div>
        <div className="p-4 flex flex-col flex-1">
          <span className="badge badge-blue mb-2 w-fit" style={{ fontSize: 10 }}>{post.category}</span>
          <h3 className="font-semibold text-sm text-white line-clamp-2 flex-1">{post.title}</h3>
          {post.excerpt && <p className="text-xs line-clamp-2 mt-1.5" style={{ color: 'var(--text-muted)' }}>{post.excerpt}</p>}
          <p className="text-xs mt-3" style={{ color: 'var(--text-muted)' }}>
            {post.readTime} min read · {new Date(post.publishedAt || post.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>
    </Link>
  )
}

/* ── Section heading ────────────────────────────────────────────────────────── */
function SectionHead({ title, accent, subtitle, to }) {
  return (
    <div className="flex items-end justify-between mb-6">
      <div>
        <h2 className="section-title">{title} <span style={accent}>{accent.text}</span></h2>
        {subtitle && <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{subtitle}</p>}
      </div>
      <Link to={to} className="btn-ghost hidden sm:flex" style={{ fontSize: 13 }}>
        View all <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  )
}

export default function HomePage() {
  const { data: stats }   = useQuery({ queryKey: ['public-stats'],   queryFn: () => api.get('/stats/public').then(r => r.data.data) })
  const { data: latestMusic }   = useQuery({ queryKey: ['latest-music'],   queryFn: () => api.get('/music',  { params: { limit: 5 } }).then(r => r.data.data) })
  const { data: latestVideos }  = useQuery({ queryKey: ['latest-videos'],  queryFn: () => api.get('/videos', { params: { limit: 6 } }).then(r => r.data.data) })
  const { data: latestPosts }   = useQuery({ queryKey: ['latest-posts'],   queryFn: () => api.get('/blog',   { params: { limit: 3 } }).then(r => r.data.data) })

  return (
    <div>
      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">

        {/* Floating glass orbs (skeuomorphic depth) */}
        {[
          { size: 420, top: '8%',  left: '5%',  color: 'rgba(255,95,109,0.07)',  delay: 0 },
          { size: 360, top: '20%', right: '3%', color: 'rgba(139,92,246,0.06)',  delay: 0.5 },
          { size: 280, bottom: '15%', left: '35%', color: 'rgba(34,211,238,0.05)', delay: 1 },
        ].map((orb, i) => (
          <div key={i} style={{
            position: 'absolute',
            width: orb.size, height: orb.size,
            top: orb.top, left: orb.left, right: orb.right, bottom: orb.bottom,
            borderRadius: '50%',
            background: `radial-gradient(circle at 35% 35%, ${orb.color}, transparent 70%)`,
            filter: 'blur(60px)',
            animationDelay: `${orb.delay}s`,
            pointerEvents: 'none',
          }} />
        ))}

        {/* Gradient overlay bottom fade */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0, height: 180,
          background: 'linear-gradient(to top, var(--bg-deep), transparent)',
          pointerEvents: 'none',
        }} />

        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-24 relative z-10 w-full">
          <div className="max-w-3xl">
            {/* Pill badge */}
            <div
              className="inline-flex items-center gap-2 mb-7 animate-fade-in"
              style={{
                background: 'rgba(255,95,109,0.08)',
                border: '1px solid rgba(255,95,109,0.2)',
                backdropFilter: 'blur(16px)',
                borderRadius: 99,
                padding: '6px 16px',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.07)',
              }}
            >
              <Zap className="w-3.5 h-3.5" style={{ color: '#ff8a94' }} />
              <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.04em', color: '#ff8a94' }}>
                Your ultimate media hub
              </span>
            </div>

            <h1 className="section-title mb-6 animate-slide-up" style={{ fontSize: 'clamp(42px,7vw,76px)' }}>
              Music.{' '}
              <span className="gradient-text">Videos.</span>
              <br />Stories.
            </h1>

            <p className="animate-slide-up" style={{ fontSize: 18, color: 'var(--text-secondary)', maxWidth: 520, lineHeight: 1.7, marginBottom: 32, animationDelay: '0.1s' }}>
              Discover, stream and download the best music, videos and stories — all in one beautifully crafted platform.
            </p>

            <div className="flex flex-wrap gap-3 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <Link to="/music"  className="btn-primary"  style={{ fontSize: 15, padding: '13px 26px' }}>
                <Play className="w-5 h-5" /> Explore Music
              </Link>
              <Link to="/videos" className="btn-secondary" style={{ fontSize: 15, padding: '12px 24px' }}>
                <Video className="w-5 h-5" /> Watch Videos
              </Link>
            </div>

            {/* Stats */}
            {stats && (
              <div className="flex flex-wrap gap-8 mt-14 animate-fade-in" style={{ animationDelay: '0.4s' }}>
                {[
                  { value: stats.music,  label: 'Tracks',   emoji: '🎵' },
                  { value: stats.videos, label: 'Videos',   emoji: '🎬' },
                  { value: stats.posts,  label: 'Articles', emoji: '📝' },
                ].map(({ value, label, emoji }) => (
                  <div key={label}>
                    <div className="font-display font-bold text-white" style={{ fontSize: 28 }}>{value}+</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{emoji} {label}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Latest Music ─────────────────────────────────────────────── */}
      {latestMusic?.length > 0 && (
        <section className="max-w-5xl mx-auto px-5 sm:px-8 py-16">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="section-title">Latest <span className="gradient-text">Tracks</span></h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>Fresh music just uploaded</p>
            </div>
            <Link to="/music" className="btn-ghost hidden sm:flex" style={{ fontSize: 13 }}>
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-2">
            {latestMusic.map(t => <MusicCard key={t._id} track={t} />)}
          </div>
        </section>
      )}

      {/* Divider */}
      {latestVideos?.length > 0 && (
        <>
          <div className="max-w-7xl mx-auto px-8">
            <div className="glow-divider" />
          </div>

          {/* ── Latest Videos ───────────────────────────────────────── */}
          <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
            <div className="flex items-end justify-between mb-6">
              <div>
                <h2 className="section-title">Latest <span className="gradient-text-violet">Videos</span></h2>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>Watch the newest uploads</p>
              </div>
              <Link to="/videos" className="btn-ghost hidden sm:flex" style={{ fontSize: 13 }}>
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {latestVideos.slice(0, 6).map(v => <VideoCard key={v._id} video={v} />)}
            </div>
          </section>
        </>
      )}

      {/* ── Blog ─────────────────────────────────────────────────────── */}
      {latestPosts?.length > 0 && (
        <>
          <div className="max-w-7xl mx-auto px-8">
            <div className="glow-divider" />
          </div>
          <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
            <div className="flex items-end justify-between mb-6">
              <div>
                <h2 className="section-title">Latest <span style={{ background: 'linear-gradient(135deg,#3b82f6,#60a5fa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Stories</span></h2>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>News and articles</p>
              </div>
              <Link to="/blog" className="btn-ghost hidden sm:flex" style={{ fontSize: 13 }}>
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {latestPosts.map(p => <BlogCard key={p._id} post={p} />)}
            </div>
          </section>
        </>
      )}

      {/* ── CTA Banner ───────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20">
        <div
          className="relative overflow-hidden p-10 text-center"
          style={{
            background: 'linear-gradient(145deg, rgba(255,95,109,0.08) 0%, rgba(255,255,255,0.03) 50%, rgba(139,92,246,0.06) 100%)',
            backdropFilter: 'blur(32px)',
            border: '1px solid rgba(255,255,255,0.10)',
            borderTopColor: 'rgba(255,95,109,0.20)',
            borderRadius: 28,
            boxShadow: '0 20px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.12)',
          }}
        >
          {/* Shine highlight */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: '40%',
            background: 'linear-gradient(to bottom, rgba(255,255,255,0.05), transparent)',
            pointerEvents: 'none',
          }} />
          <div className="relative z-10">
            <div style={{ fontSize: 40, marginBottom: 14 }}>🎶</div>
            <h2 className="font-display font-bold mb-3" style={{ fontSize: 30 }}>Never Miss a Beat</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 15, maxWidth: 400, margin: '0 auto 24px', lineHeight: 1.6 }}>
              Download your favorite music and videos to enjoy anywhere, anytime.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/music" className="btn-primary"><Download className="w-4 h-4" /> Browse Downloads</Link>
              <Link to="/blog"  className="btn-secondary"><FileText className="w-4 h-4" /> Read Articles</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
