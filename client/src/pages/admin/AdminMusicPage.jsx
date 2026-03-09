import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Search, Edit2, Trash2, Music, Download, Play, Eye, EyeOff, Star, Upload } from 'lucide-react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import api from '../../services/api'
import { formatDistanceToNow } from 'date-fns'

function MusicModal({ music, onClose }) {
  const queryClient = useQueryClient()
  const isEdit = !!music
  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    defaultValues: music ? {
      title: music.title,
      artist: music.artist,
      album: music.album,
      genre: Array.isArray(music.genre) ? music.genre.join(', ') : music.genre,
      description: music.description,
      releaseYear: music.releaseYear,
      tags: Array.isArray(music.tags) ? music.tags.join(', ') : music.tags,
      isPublished: music.isPublished,
      isFeatured: music.isFeatured,
      allowDownload: music.allowDownload,
    } : { allowDownload: true, isPublished: false }
  })

  const mutation = useMutation({
    mutationFn: async (formData) => {
      if (isEdit) {
        return api.put(`/music/admin/${music._id}`, formData)
      } else {
        const fd = new FormData()
        Object.entries(formData).forEach(([k, v]) => {
          if (k === 'audioFile' && v?.[0]) fd.append('audioFile', v[0])
          else if (k === 'coverImage' && v?.[0]) fd.append('coverImage', v[0])
          else if (v !== undefined && v !== null) fd.append(k, v)
        })
        return api.post('/music/admin', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-music'])
      toast.success(isEdit ? 'Track updated!' : 'Track uploaded!')
      onClose()
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Operation failed')
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-dark-900 border border-dark-700 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-scale-in">
        <div className="flex items-center justify-between p-6 border-b border-dark-700">
          <h2 className="font-display font-bold text-lg">{isEdit ? 'Edit Track' : 'Upload Track'}</h2>
          <button onClick={onClose} className="text-dark-400 hover:text-white text-2xl leading-none">×</button>
        </div>

        <form onSubmit={handleSubmit(data => mutation.mutate(data))} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Title *</label>
              <input {...register('title', { required: true })} className="input-field" placeholder="Track title" />
            </div>
            <div>
              <label className="label">Artist *</label>
              <input {...register('artist', { required: true })} className="input-field" placeholder="Artist name" />
            </div>
            <div>
              <label className="label">Album</label>
              <input {...register('album')} className="input-field" placeholder="Album name" />
            </div>
            <div>
              <label className="label">Genre (comma separated)</label>
              <input {...register('genre')} className="input-field" placeholder="Pop, R&B, Hip-Hop" />
            </div>
            <div>
              <label className="label">Release Year</label>
              <input {...register('releaseYear')} type="number" className="input-field" placeholder="2024" />
            </div>
          </div>

          <div>
            <label className="label">Description</label>
            <textarea {...register('description')} rows={3} className="input-field resize-none" placeholder="Track description..." />
          </div>

          <div>
            <label className="label">Tags (comma separated)</label>
            <input {...register('tags')} className="input-field" placeholder="chill, vibes, summer" />
          </div>

          {!isEdit && (
            <>
              <div>
                <label className="label">Audio File * (MP3, WAV, FLAC)</label>
                <input {...register('audioFile', { required: !isEdit })} type="file" accept="audio/*" className="input-field" />
              </div>
              <div>
                <label className="label">Cover Image</label>
                <input {...register('coverImage')} type="file" accept="image/*" className="input-field" />
              </div>
            </>
          )}

          <div className="grid grid-cols-3 gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input {...register('isPublished')} type="checkbox" className="rounded" />
              <span className="text-sm text-dark-200">Published</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input {...register('isFeatured')} type="checkbox" className="rounded" />
              <span className="text-sm text-dark-200">Featured</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input {...register('allowDownload')} type="checkbox" className="rounded" />
              <span className="text-sm text-dark-200">Allow Download</span>
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary flex-1 justify-center">
              {mutation.isPending ? 'Saving...' : isEdit ? 'Save Changes' : 'Upload Track'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function AdminMusicPage() {
  const [showModal, setShowModal] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-music', search, filter],
    queryFn: () => api.get('/music/admin/all', {
      params: { search: search || undefined, published: filter === 'all' ? undefined : filter === 'published' }
    }).then(r => r.data)
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/music/admin/${id}`),
    onSuccess: () => { queryClient.invalidateQueries(['admin-music']); toast.success('Track deleted') },
    onError: (err) => toast.error(err.response?.data?.error || 'Delete failed')
  })

  const togglePublish = useMutation({
    mutationFn: ({ id, isPublished }) => api.put(`/music/admin/${id}`, { isPublished: !isPublished }),
    onSuccess: () => queryClient.invalidateQueries(['admin-music']),
    onError: (err) => toast.error(err.response?.data?.error || 'Failed')
  })

  const handleDelete = (item) => {
    if (window.confirm(`Delete "${item.title}"? This cannot be undone.`)) {
      deleteMutation.mutate(item._id)
    }
  }

  const music = data?.data || []
  const pagination = data?.pagination

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold">Music Library</h1>
          <p className="text-dark-400 text-sm mt-1">
            {pagination?.total || 0} tracks total
          </p>
        </div>
        <button onClick={() => { setEditItem(null); setShowModal(true) }} className="btn-primary">
          <Upload className="w-4 h-4" /> Upload Track
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
          <input
            className="input-field pl-10"
            placeholder="Search music..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {['all', 'published', 'draft'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all capitalize ${
                filter === f ? 'bg-brand-500 text-white' : 'bg-dark-800 text-dark-300 hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="p-8 space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex gap-4 items-center">
                <div className="skeleton w-10 h-10 rounded-xl"></div>
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 rounded w-48"></div>
                  <div className="skeleton h-3 rounded w-32"></div>
                </div>
              </div>
            ))}
          </div>
        ) : music.length === 0 ? (
          <div className="p-12 text-center">
            <Music className="w-12 h-12 text-dark-600 mx-auto mb-3" />
            <p className="text-dark-400 font-medium">No tracks yet</p>
            <button onClick={() => setShowModal(true)} className="btn-primary mt-4 mx-auto">
              <Plus className="w-4 h-4" /> Upload your first track
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-700">
                  <th className="table-cell text-left text-xs uppercase tracking-wider text-dark-400 font-semibold">Track</th>
                  <th className="table-cell text-left text-xs uppercase tracking-wider text-dark-400 font-semibold hidden md:table-cell">Genre</th>
                  <th className="table-cell text-right text-xs uppercase tracking-wider text-dark-400 font-semibold hidden sm:table-cell">Stats</th>
                  <th className="table-cell text-left text-xs uppercase tracking-wider text-dark-400 font-semibold">Status</th>
                  <th className="table-cell text-right text-xs uppercase tracking-wider text-dark-400 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-800">
                {music.map(track => (
                  <tr key={track._id} className="hover:bg-dark-800/30 transition-colors">
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-dark-700 overflow-hidden flex-shrink-0">
                          {track.coverImage?.url ? (
                            <img src={track.coverImage.url} alt={track.title} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Music className="w-4 h-4 text-dark-500" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-white truncate max-w-[180px]">{track.title}</p>
                          <p className="text-xs text-dark-400 truncate">{track.artist}</p>
                        </div>
                      </div>
                    </td>
                    <td className="table-cell hidden md:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {(track.genre || []).slice(0, 2).map(g => (
                          <span key={g} className="badge badge-purple text-xs">{g}</span>
                        ))}
                      </div>
                    </td>
                    <td className="table-cell text-right hidden sm:table-cell">
                      <div className="flex items-center justify-end gap-3">
                        <span className="flex items-center gap-1 text-xs text-dark-400">
                          <Play className="w-3 h-3" /> {(track.playCount || 0).toLocaleString()}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-dark-400">
                          <Download className="w-3 h-3" /> {(track.downloadCount || 0).toLocaleString()}
                        </span>
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <span className={track.isPublished ? 'badge-green' : 'badge-yellow'}>
                          {track.isPublished ? 'Live' : 'Draft'}
                        </span>
                        {track.isFeatured && <Star className="w-3.5 h-3.5 text-amber-400" />}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => togglePublish.mutate({ id: track._id, isPublished: track.isPublished })}
                          className="p-1.5 rounded-lg text-dark-400 hover:text-white hover:bg-dark-700 transition-all"
                          title={track.isPublished ? 'Unpublish' : 'Publish'}
                        >
                          {track.isPublished ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => { setEditItem(track); setShowModal(true) }}
                          className="p-1.5 rounded-lg text-dark-400 hover:text-white hover:bg-dark-700 transition-all"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(track)}
                          className="p-1.5 rounded-lg text-dark-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <MusicModal
          music={editItem}
          onClose={() => { setShowModal(false); setEditItem(null) }}
        />
      )}
    </div>
  )
}
