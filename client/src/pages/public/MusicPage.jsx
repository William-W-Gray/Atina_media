import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Music, Play, Download, Search, Filter, Star, X } from 'lucide-react'
import api from '../../services/api'

const glassCard = {
  background: 'linear-gradient(145deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.025) 100%)',
  backdropFilter: 'blur(24px)',
  WebkitBackdropFilter: 'blur(24px)',
  border: '1px solid rgba(255,255,255,0.10)',
  borderTopColor: 'rgba(255,255,255,0.18)',
  borderRadius: 18,
  boxShadow: '0 6px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)',
  transition: 'all 0.25s ease',
}

function TrackRow({ track, index, onPlay, isPlaying }) {
  return (
    <div
      className="flex items-center gap-4 p-3.5 cursor-pointer"
      style={{
        ...glassCard,
        ...(isPlaying ? {
          background: 'linear-gradient(145deg, rgba(255,95,109,0.12) 0%, rgba(255,195,113,0.04) 100%)',
          borderColor: 'rgba(255,95,109,0.22)',
          borderTopColor: 'rgba(255,95,109,0.32)',
          boxShadow: '0 6px 24px rgba(255,95,109,0.12), inset 0 1px 0 rgba(255,255,255,0.08)',
        } : {})
      }}
      onClick={() => onPlay(track)}
      onMouseEnter={e => { if (!isPlaying) { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 12px 36px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.12)' } }}
      onMouseLeave={e => { if (!isPlaying) { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 6px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)' } }}
    >
      {/* Index / playing indicator */}
      <div className="w-7 text-center flex-shrink-0">
        {isPlaying
          ? <div className="flex items-center justify-center gap-0.5">
              {[0,1,2].map(i => (
                <div key={i} className="w-0.5 rounded-full"
                  style={{ height: [12,16,10][i], background: '#ff5f6d', animation: `bounce 0.8s ${i*0.15}s infinite alternate` }} />
              ))}
            </div>
          : <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
              {String(index + 1).padStart(2, '0')}
            </span>
        }
      </div>

      {/* Cover */}
      <div className="w-11 h-11 rounded-xl flex-shrink-0 overflow-hidden relative"
        style={{ border: '1px solid rgba(255,255,255,0.09)', flexShrink: 0 }}>
        {track.coverImage?.url
          ? <img src={track.coverImage.url} alt={track.title} className="w-full h-full object-cover" />
          : <div className="w-full h-full flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,rgba(255,95,109,0.15),rgba(255,195,113,0.08))' }}>
              <Music className="w-4 h-4" style={{ color: '#ff8a94' }} />
            </div>
        }
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="font-semibold text-sm truncate text-white">{track.title}</p>
          {track.isFeatured && <Star className="w-3 h-3 flex-shrink-0" style={{ color: '#fbbf24' }} fill="#fbbf24" />}
        </div>
        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{track.artist}</p>
      </div>

      {/* Genres */}
      <div className="hidden sm:flex flex-wrap gap-1 max-w-[120px]">
        {(track.genre || []).slice(0, 1).map(g => (
          <span key={g} className="badge badge-purple" style={{ fontSize: 10 }}>{g}</span>
        ))}
      </div>

      {/* Duration */}
      <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace', flexShrink: 0, display: 'none' }}
        className="sm:block">
        {track.audioFile?.duration
          ? `${Math.floor(track.audioFile.duration / 60)}:${String(Math.floor(track.audioFile.duration % 60)).padStart(2,'0')}`
          : '--:--'}
      </span>

      {/* Download */}
      {track.allowDownload && (
        <a href={track.audioFile?.url} download onClick={e => e.stopPropagation()}
          className="flex-shrink-0 p-1.5 rounded-lg transition-all"
          style={{ color: 'var(--text-muted)' }}
          onMouseEnter={e => { e.currentTarget.style.color = '#ff8a94'; e.currentTarget.style.background = 'rgba(255,95,109,0.08)' }}
          onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'transparent' }}
          title="Download">
          <Download className="w-4 h-4" />
        </a>
      )}
    </div>
  )
}

/* Bouncing bar keyframes injected once */
if (typeof document !== 'undefined' && !document.getElementById('bounce-kf')) {
  const s = document.createElement('style')
  s.id = 'bounce-kf'
  s.textContent = '@keyframes bounce { from { transform: scaleY(0.4) } to { transform: scaleY(1) } }'
  document.head.appendChild(s)
}

export default function MusicPage() {
  const [search, setSearch]   = useState('')
  const [genre, setGenre]     = useState('')
  const [page, setPage]       = useState(1)
  const [currentTrack, setCurrent] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['music', search, genre, page],
    queryFn: () => api.get('/music', { params: { search: search || undefined, genre: genre || undefined, page, limit: 20 } }).then(r => r.data),
  })

  const { data: genresData } = useQuery({
    queryKey: ['genres'],
    queryFn: () => api.get('/music/genres/list').then(r => r.data.data),
  })

  const tracks     = data?.data || []
  const pagination = data?.pagination

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="section-title mb-2">Music <span className="gradient-text">Library</span></h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Stream and download your favourite tracks</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
          <input className="input-field pl-10" placeholder="Search tracks, artists…"
            value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
        </div>
        {genresData?.length > 0 && (
          <div className="relative">
            <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
            <select className="input-field pl-10 min-w-[156px]" value={genre} onChange={e => { setGenre(e.target.value); setPage(1) }}>
              <option value="">All Genres</option>
              {genresData.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
        )}
      </div>

      {/* Track List */}
      {isLoading ? (
        <div className="space-y-2">
          {[...Array(8)].map((_, i) => <div key={i} className="skeleton h-[62px] rounded-xl" />)}
        </div>
      ) : tracks.length === 0 ? (
        <div className="text-center py-20">
          <Music className="w-16 h-16 mx-auto mb-4" style={{ color: 'rgba(255,255,255,0.1)' }} />
          <p className="font-semibold" style={{ color: 'var(--text-secondary)' }}>No tracks found</p>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>
            {search ? 'Try a different search term' : 'No music uploaded yet'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {tracks.map((track, i) => (
            <TrackRow key={track._id} track={track} index={i}
              onPlay={t => setCurrent(t)}
              isPlaying={currentTrack?._id === track._id} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination?.pages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-8">
          <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="btn-secondary text-sm py-2 px-4">← Prev</button>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{page} / {pagination.pages}</span>
          <button disabled={page >= pagination.pages} onClick={() => setPage(p => p + 1)} className="btn-secondary text-sm py-2 px-4">Next →</button>
        </div>
      )}

      {/* ── Floating Glass Mini-Player ─────────────────────────── */}
      {currentTrack && (
        <div
          className="fixed bottom-5 left-1/2 animate-slide-up"
          style={{
            transform: 'translateX(-50%)',
            zIndex: 60,
            width: 'min(92vw, 600px)',
            background: 'linear-gradient(145deg, rgba(20,22,36,0.96) 0%, rgba(10,11,20,0.97) 100%)',
            backdropFilter: 'blur(40px) saturate(200%)',
            WebkitBackdropFilter: 'blur(40px) saturate(200%)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderTopColor: 'rgba(255,255,255,0.20)',
            borderRadius: 20,
            boxShadow: '0 24px 64px rgba(0,0,0,0.75), 0 0 0 1px rgba(255,95,109,0.10), inset 0 1px 0 rgba(255,255,255,0.10)',
            padding: '14px 18px',
          }}
        >
          {/* Shine bar */}
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '40%', background: 'linear-gradient(to bottom, rgba(255,255,255,0.04), transparent)', borderRadius: '20px 20px 0 0', pointerEvents: 'none' }} />

          <div className="flex items-center gap-4 relative z-10">
            <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0"
              style={{ border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 4px 12px rgba(0,0,0,0.4)' }}>
              {currentTrack.coverImage?.url
                ? <img src={currentTrack.coverImage.url} className="w-full h-full object-cover" alt="" />
                : <div className="w-full h-full flex items-center justify-center"
                    style={{ background: 'linear-gradient(135deg,rgba(255,95,109,0.2),rgba(255,195,113,0.1))' }}>
                    <Music className="w-4 h-4" style={{ color: '#ff8a94' }} />
                  </div>
              }
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate text-white">{currentTrack.title}</p>
              <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{currentTrack.artist}</p>
            </div>
            <audio key={currentTrack._id} src={currentTrack.audioFile?.url} controls autoPlay
              style={{ maxWidth: 220, height: 30, flexShrink: 0 }} />
            <button onClick={() => setCurrent(null)}
              className="flex-shrink-0 p-1.5 rounded-lg transition-all"
              style={{ color: 'var(--text-muted)' }}
              onMouseEnter={e => { e.currentTarget.style.color = '#f87171'; e.currentTarget.style.background = 'rgba(239,68,68,0.1)' }}
              onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'transparent' }}>
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
