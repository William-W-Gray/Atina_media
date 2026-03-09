// BlogPage.jsx
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { FileText, Search, Clock, Eye } from 'lucide-react'
import api from '../../services/api'

export default function BlogPage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['blog', search, category, page],
    queryFn: () => api.get('/blog', { params: { search: search || undefined, category: category || undefined, page, limit: 9 } }).then(r => r.data)
  })

  const { data: categories } = useQuery({
    queryKey: ['blog-categories'],
    queryFn: () => api.get('/blog/categories/list').then(r => r.data.data)
  })

  const posts = data?.data || []
  const pagination = data?.pagination

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <h1 className="section-title mb-2">Blog & <span className="text-blue-400">News</span></h1>
        <p className="text-dark-400">Stories, news, and insights</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
          <input className="input-field pl-10" placeholder="Search articles..." value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setCategory('')} className={`px-3 py-2 rounded-xl text-sm transition-all ${!category ? 'bg-blue-500 text-white' : 'bg-dark-800 text-dark-300 hover:text-white'}`}>All</button>
          {(categories || []).slice(0, 5).map(c => (
            <button key={c} onClick={() => setCategory(c)} className={`px-3 py-2 rounded-xl text-sm transition-all capitalize ${category === c ? 'bg-blue-500 text-white' : 'bg-dark-800 text-dark-300 hover:text-white'}`}>{c}</button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-72 rounded-2xl"></div>)}
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-20">
          <FileText className="w-16 h-16 text-dark-700 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-dark-300 mb-2">No posts found</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map(post => (
            <Link key={post._id} to={`/blog/${post.slug}`} className="group card-hover flex flex-col">
              <div className="h-48 bg-dark-800 overflow-hidden">
                {post.coverImage?.url ? (
                  <img src={post.coverImage.url} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500/10 to-indigo-500/10">
                    <FileText className="w-10 h-10 text-dark-600" />
                  </div>
                )}
              </div>
              <div className="p-5 flex flex-col flex-1">
                <span className="badge badge-blue mb-2 w-fit">{post.category}</span>
                <h2 className="font-semibold text-white text-sm line-clamp-2 flex-1 mb-2">{post.title}</h2>
                {post.excerpt && <p className="text-xs text-dark-400 line-clamp-2 mb-3">{post.excerpt}</p>}
                <div className="flex items-center gap-3 text-xs text-dark-500 mt-auto">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {post.readTime} min</span>
                  <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {(post.viewCount || 0).toLocaleString()}</span>
                  <span>{new Date(post.publishedAt || post.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {pagination?.pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="btn-secondary text-sm py-2 disabled:opacity-40">← Prev</button>
          <span className="text-dark-400 text-sm">{page} of {pagination.pages}</span>
          <button disabled={page >= pagination.pages} onClick={() => setPage(p => p + 1)} className="btn-secondary text-sm py-2 disabled:opacity-40">Next →</button>
        </div>
      )}
    </div>
  )
}
