// AdminVideosPage.jsx
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Search, Edit2, Trash2, Video, Eye, EyeOff, Star, Upload } from 'lucide-react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import api from '../../services/api'

function VideoModal({ video, onClose }) {
  const queryClient = useQueryClient()
  const isEdit = !!video
  const { register, handleSubmit } = useForm({
    defaultValues: video ? {
      title: video.title,
      description: video.description,
      category: video.category,
      tags: Array.isArray(video.tags) ? video.tags.join(', ') : video.tags,
      isPublished: video.isPublished,
      isFeatured: video.isFeatured,
      allowDownload: video.allowDownload,
      embedId: video.externalEmbed?.embedId,
      embedPlatform: video.externalEmbed?.platform,
    } : { category: 'other', isPublished: false }
  })

  const mutation = useMutation({
    mutationFn: async (formData) => {
      if (isEdit) {
        return api.put(`/videos/admin/${video._id}`, formData)
      } else {
        const fd = new FormData()
        Object.entries(formData).forEach(([k, v]) => {
          if (k === 'videoFile' && v?.[0]) fd.append('videoFile', v[0])
          else if (k === 'thumbnail' && v?.[0]) fd.append('thumbnail', v[0])
          else if (v !== undefined && v !== null) fd.append(k, v)
        })
        return api.post('/videos/admin', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-videos'])
      toast.success(isEdit ? 'Video updated!' : 'Video added!')
      onClose()
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Operation failed')
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-dark-900 border border-dark-700 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-scale-in">
        <div className="flex items-center justify-between p-6 border-b border-dark-700">
          <h2 className="font-display font-bold text-lg">{isEdit ? 'Edit Video' : 'Add Video'}</h2>
          <button onClick={onClose} className="text-dark-400 hover:text-white text-2xl leading-none">×</button>
        </div>
        <form onSubmit={handleSubmit(data => mutation.mutate(data))} className="p-6 space-y-4">
          <div>
            <label className="label">Title *</label>
            <input {...register('title', { required: true })} className="input-field" placeholder="Video title" />
          </div>
          <div>
            <label className="label">Category</label>
            <select {...register('category')} className="input-field">
              <option value="music_video">Music Video</option>
              <option value="documentary">Documentary</option>
              <option value="tutorial">Tutorial</option>
              <option value="entertainment">Entertainment</option>
              <option value="news">News</option>
              <option value="sports">Sports</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea {...register('description')} rows={3} className="input-field resize-none" />
          </div>
          <div>
            <label className="label">Tags (comma separated)</label>
            <input {...register('tags')} className="input-field" />
          </div>
          {!isEdit && (
            <>
              <div className="bg-dark-800 rounded-xl p-4 space-y-3">
                <p className="text-sm font-medium text-dark-200">Upload or Embed</p>
                <div>
                  <label className="label">Upload Video File (MP4, MOV)</label>
                  <input {...register('videoFile')} type="file" accept="video/*" className="input-field" />
                </div>
                <div className="text-center text-dark-500 text-sm">— OR —</div>
                <div>
                  <label className="label">YouTube Video ID</label>
                  <input {...register('embedId')} className="input-field" placeholder="dQw4w9WgXcQ" />
                  <input {...register('embedPlatform')} type="hidden" value="youtube" />
                </div>
              </div>
              <div>
                <label className="label">Thumbnail Image</label>
                <input {...register('thumbnail')} type="file" accept="image/*" className="input-field" />
              </div>
            </>
          )}
          <div className="grid grid-cols-3 gap-4">
            {[['isPublished', 'Published'], ['isFeatured', 'Featured'], ['allowDownload', 'Allow Download']].map(([name, label]) => (
              <label key={name} className="flex items-center gap-2 cursor-pointer">
                <input {...register(name)} type="checkbox" className="rounded" />
                <span className="text-sm text-dark-200">{label}</span>
              </label>
            ))}
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary flex-1 justify-center">
              {mutation.isPending ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Video'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function AdminVideosPage() {
  const [showModal, setShowModal] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [search, setSearch] = useState('')
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-videos', search],
    queryFn: () => api.get('/videos/admin/all', { params: { search: search || undefined } }).then(r => r.data)
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/videos/admin/${id}`),
    onSuccess: () => { queryClient.invalidateQueries(['admin-videos']); toast.success('Video deleted') },
    onError: (err) => toast.error(err.response?.data?.error || 'Delete failed')
  })

  const togglePublish = useMutation({
    mutationFn: ({ id, isPublished }) => api.put(`/videos/admin/${id}`, { isPublished: !isPublished }),
    onSuccess: () => queryClient.invalidateQueries(['admin-videos']),
  })

  const videos = data?.data || []

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold">Video Library</h1>
          <p className="text-dark-400 text-sm mt-1">{data?.pagination?.total || 0} videos total</p>
        </div>
        <button onClick={() => { setEditItem(null); setShowModal(true) }} className="btn-primary">
          <Plus className="w-4 h-4" /> Add Video
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
        <input className="input-field pl-10" placeholder="Search videos..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="p-8 space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="skeleton h-16 rounded-xl"></div>)}</div>
        ) : videos.length === 0 ? (
          <div className="p-12 text-center">
            <Video className="w-12 h-12 text-dark-600 mx-auto mb-3" />
            <p className="text-dark-400 font-medium">No videos yet</p>
            <button onClick={() => setShowModal(true)} className="btn-primary mt-4 mx-auto"><Plus className="w-4 h-4" /> Add first video</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-700">
                  <th className="table-cell text-left text-xs uppercase tracking-wider text-dark-400 font-semibold">Video</th>
                  <th className="table-cell text-left text-xs uppercase tracking-wider text-dark-400 font-semibold hidden md:table-cell">Category</th>
                  <th className="table-cell text-right text-xs uppercase tracking-wider text-dark-400 font-semibold hidden sm:table-cell">Views</th>
                  <th className="table-cell text-left text-xs uppercase tracking-wider text-dark-400 font-semibold">Status</th>
                  <th className="table-cell text-right text-xs uppercase tracking-wider text-dark-400 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-800">
                {videos.map(v => (
                  <tr key={v._id} className="hover:bg-dark-800/30 transition-colors">
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        <div className="w-16 h-10 rounded-lg bg-dark-700 overflow-hidden flex-shrink-0">
                          {v.thumbnail?.url ? (
                            <img src={v.thumbnail.url} alt={v.title} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center"><Video className="w-4 h-4 text-dark-500" /></div>
                          )}
                        </div>
                        <p className="text-sm font-medium text-white truncate max-w-[160px]">{v.title}</p>
                      </div>
                    </td>
                    <td className="table-cell hidden md:table-cell">
                      <span className="badge badge-blue capitalize">{v.category?.replace('_', ' ')}</span>
                    </td>
                    <td className="table-cell text-right hidden sm:table-cell">
                      <span className="flex items-center justify-end gap-1 text-xs text-dark-400">
                        <Eye className="w-3 h-3" /> {(v.viewCount || 0).toLocaleString()}
                      </span>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <span className={v.isPublished ? 'badge-green' : 'badge-yellow'}>{v.isPublished ? 'Live' : 'Draft'}</span>
                        {v.isFeatured && <Star className="w-3.5 h-3.5 text-amber-400" />}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => togglePublish.mutate({ id: v._id, isPublished: v.isPublished })} className="p-1.5 rounded-lg text-dark-400 hover:text-white hover:bg-dark-700">
                          {v.isPublished ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                        <button onClick={() => { setEditItem(v); setShowModal(true) }} className="p-1.5 rounded-lg text-dark-400 hover:text-white hover:bg-dark-700">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => window.confirm('Delete?') && deleteMutation.mutate(v._id)} className="p-1.5 rounded-lg text-dark-400 hover:text-red-400 hover:bg-red-500/10">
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

      {showModal && <VideoModal video={editItem} onClose={() => { setShowModal(false); setEditItem(null) }} />}
    </div>
  )
}
