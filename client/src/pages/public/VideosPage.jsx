// VideosPage.jsx
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Video, Play, Search, Eye, TrendingUp } from 'lucide-react'
import api from '../../services/api'

export function VideosPage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['videos', search, category, page],
    queryFn: () => api.get('/videos', { params: { search: search || undefined, category: category || undefined, page, limit: 12 } }).then(r => r.data)
  })

  const videos = data?.data || []
  const pagination = data?.pagination

  const categories = ['music_video', 'documentary', 'tutorial', 'entertainment', 'news', 'sports', 'other']

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <h1 className="section-title mb-2">Video <span className="text-purple-400">Library</span></h1>
        <p className="text-dark-400">Watch and download our latest videos</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
          <input className="input-field pl-10" placeholder="Search videos..." value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setCategory('')} className={`px-3 py-2 rounded-xl text-sm transition-all ${!category ? 'bg-purple-500 text-white' : 'bg-dark-800 text-dark-300 hover:text-white'}`}>All</button>
          {categories.slice(0, 4).map(c => (
            <button key={c} onClick={() => setCategory(c)} className={`px-3 py-2 rounded-xl text-sm transition-all capitalize ${category === c ? 'bg-purple-500 text-white' : 'bg-dark-800 text-dark-300 hover:text-white'}`}>
              {c.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton aspect-video rounded-2xl"></div>)}
        </div>
      ) : videos.length === 0 ? (
        <div className="text-center py-20">
          <Video className="w-16 h-16 text-dark-700 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-dark-300 mb-2">No videos found</h3>
          <p className="text-dark-500">{search ? 'Try a different search term' : 'No videos uploaded yet'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {videos.map(video => (
            <Link key={video._id} to={`/videos/${video._id}`} className="group card-hover">
              <div className="aspect-video bg-dark-800 overflow-hidden relative">
                {video.thumbnail?.url ? (
                  <img src={video.thumbnail.url} alt={video.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-500/10 to-blue-500/10">
                    <Video className="w-10 h-10 text-dark-600" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                    <Play className="w-6 h-6 text-white ml-1" fill="white" />
                  </div>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-white text-sm line-clamp-2 mb-2">{video.title}</h3>
                <div className="flex items-center gap-3 text-xs text-dark-400">
                  <span className="badge badge-purple capitalize">{video.category?.replace('_', ' ')}</span>
                  <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {(video.viewCount || 0).toLocaleString()}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {pagination && pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="btn-secondary text-sm py-2 disabled:opacity-40">← Prev</button>
          <span className="text-dark-400 text-sm">{page} of {pagination.pages}</span>
          <button disabled={page >= pagination.pages} onClick={() => setPage(p => p + 1)} className="btn-secondary text-sm py-2 disabled:opacity-40">Next →</button>
        </div>
      )}
    </div>
  )
}

export default VideosPage
