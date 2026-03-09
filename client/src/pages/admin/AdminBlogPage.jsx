import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Search, Edit2, Trash2, FileText, Eye, EyeOff, Star, Clock } from 'lucide-react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { formatDistanceToNow } from 'date-fns'
import api from '../../services/api'

function BlogModal({ post, onClose }) {
  const queryClient = useQueryClient()
  const isEdit = !!post
  const { register, handleSubmit } = useForm({
    defaultValues: post ? {
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      category: post.category,
      tags: Array.isArray(post.tags) ? post.tags.join(', ') : post.tags,
      isPublished: post.isPublished,
      isFeatured: post.isFeatured,
    } : { isPublished: false }
  })

  const mutation = useMutation({
    mutationFn: async (formData) => {
      const fd = new FormData()
      Object.entries(formData).forEach(([k, v]) => {
        if (k === 'coverImage' && v?.[0]) fd.append('coverImage', v[0])
        else if (v !== undefined && v !== null) fd.append(k, v)
      })
      if (isEdit) return api.put(`/blog/admin/${post._id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      return api.post('/blog/admin', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-blog'])
      toast.success(isEdit ? 'Post updated!' : 'Post created!')
      onClose()
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Operation failed')
  })

  // Fetch full post for editing
  const { data: fullPost } = useQuery({
    queryKey: ['admin-blog-post', post?._id],
    queryFn: () => post ? api.get(`/blog/admin/${post._id}`).then(r => r.data.data) : null,
    enabled: !!post
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-dark-900 border border-dark-700 rounded-2xl w-full max-w-3xl max-h-[95vh] overflow-y-auto animate-scale-in">
        <div className="flex items-center justify-between p-6 border-b border-dark-700">
          <h2 className="font-display font-bold text-lg">{isEdit ? 'Edit Post' : 'Create Post'}</h2>
          <button onClick={onClose} className="text-dark-400 hover:text-white text-2xl leading-none">×</button>
        </div>
        <form onSubmit={handleSubmit(data => mutation.mutate(data))} className="p-6 space-y-4">
          <div>
            <label className="label">Title *</label>
            <input {...register('title', { required: true })} className="input-field text-lg" placeholder="Post title..." />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Category *</label>
              <input {...register('category', { required: true })} className="input-field" placeholder="Technology, Music, News..." />
            </div>
            <div>
              <label className="label">Tags (comma separated)</label>
              <input {...register('tags')} className="input-field" placeholder="tag1, tag2, tag3" />
            </div>
          </div>

          <div>
            <label className="label">Excerpt (short summary)</label>
            <textarea {...register('excerpt')} rows={2} className="input-field resize-none" placeholder="Brief description..." />
          </div>

          <div>
            <label className="label">Content * (HTML supported)</label>
            <textarea
              {...register('content', { required: true })}
              rows={12}
              className="input-field resize-y font-mono text-sm"
              placeholder="Write your post content here. HTML is supported..."
              defaultValue={fullPost?.content || post?.content || ''}
            />
          </div>

          <div>
            <label className="label">Cover Image</label>
            <input {...register('coverImage')} type="file" accept="image/*" className="input-field" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input {...register('isPublished')} type="checkbox" className="rounded" />
              <span className="text-sm text-dark-200">Publish immediately</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input {...register('isFeatured')} type="checkbox" className="rounded" />
              <span className="text-sm text-dark-200">Featured post</span>
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary flex-1 justify-center">
              {mutation.isPending ? 'Saving...' : isEdit ? 'Save Changes' : 'Publish Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function AdminBlogPage() {
  const [showModal, setShowModal] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [search, setSearch] = useState('')
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-blog', search],
    queryFn: () => api.get('/blog/admin/all', { params: { search: search || undefined } }).then(r => r.data)
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/blog/admin/${id}`),
    onSuccess: () => { queryClient.invalidateQueries(['admin-blog']); toast.success('Post deleted') },
    onError: (err) => toast.error(err.response?.data?.error || 'Delete failed')
  })

  const togglePublish = useMutation({
    mutationFn: ({ id, isPublished }) => api.put(`/blog/admin/${id}`, { isPublished: !isPublished }),
    onSuccess: () => queryClient.invalidateQueries(['admin-blog']),
  })

  const posts = data?.data || []

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold">Blog Posts</h1>
          <p className="text-dark-400 text-sm mt-1">{data?.pagination?.total || 0} posts total</p>
        </div>
        <button onClick={() => { setEditItem(null); setShowModal(true) }} className="btn-primary">
          <Plus className="w-4 h-4" /> New Post
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
        <input className="input-field pl-10" placeholder="Search posts..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="space-y-3">
        {isLoading ? (
          [...Array(4)].map((_, i) => <div key={i} className="skeleton h-20 rounded-2xl"></div>)
        ) : posts.length === 0 ? (
          <div className="card p-12 text-center">
            <FileText className="w-12 h-12 text-dark-600 mx-auto mb-3" />
            <p className="text-dark-400 font-medium">No blog posts yet</p>
            <button onClick={() => setShowModal(true)} className="btn-primary mt-4 mx-auto"><Plus className="w-4 h-4" /> Write your first post</button>
          </div>
        ) : posts.map(post => (
          <div key={post._id} className="card p-4 flex items-center gap-4">
            {post.coverImage?.url && (
              <img src={post.coverImage.url} alt={post.title} className="w-16 h-12 object-cover rounded-xl flex-shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <p className="font-medium text-white truncate">{post.title}</p>
                {post.isFeatured && <Star className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />}
              </div>
              <div className="flex items-center gap-3 text-xs text-dark-400">
                <span className="badge badge-purple">{post.category}</span>
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {post.readTime}min</span>
                <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {(post.viewCount || 0).toLocaleString()}</span>
                <span>{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className={post.isPublished ? 'badge-green' : 'badge-yellow'}>
                {post.isPublished ? 'Published' : 'Draft'}
              </span>
              <button onClick={() => togglePublish.mutate({ id: post._id, isPublished: post.isPublished })} className="p-1.5 rounded-lg text-dark-400 hover:text-white hover:bg-dark-700">
                {post.isPublished ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              <button onClick={() => { setEditItem(post); setShowModal(true) }} className="p-1.5 rounded-lg text-dark-400 hover:text-white hover:bg-dark-700">
                <Edit2 className="w-4 h-4" />
              </button>
              <button onClick={() => window.confirm('Delete this post?') && deleteMutation.mutate(post._id)} className="p-1.5 rounded-lg text-dark-400 hover:text-red-400 hover:bg-red-500/10">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && <BlogModal post={editItem} onClose={() => { setShowModal(false); setEditItem(null) }} />}
    </div>
  )
}
