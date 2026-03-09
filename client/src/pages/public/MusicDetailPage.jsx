import { useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import api from '../../services/api'

export default function MusicDetailPage() {
  const params = useParams()
  const id = params.id || params.slug

  const endpointMap = {
    MusicDetailPage: '/music',
    VideoDetailPage: '/videos',
    BlogPostPage: '/blog',
  }

  const backMap = {
    MusicDetailPage: '/music',
    VideoDetailPage: '/videos',
    BlogPostPage: '/blog',
  }

  const endpoint = 'MusicDetailPage' === 'MusicDetailPage' ? '/music' : 'MusicDetailPage' === 'VideoDetailPage' ? '/videos' : '/blog'
  const back     = 'MusicDetailPage' === 'MusicDetailPage' ? '/music' : 'MusicDetailPage' === 'VideoDetailPage' ? '/videos' : '/blog'

  const { data, isLoading, error } = useQuery({
    queryKey: ['detail-MusicDetailPage', id],
    queryFn: () => api.get(`${endpoint}/${id}`).then(r => r.data.data),
  })

  if (isLoading) return (
    <div className="max-w-3xl mx-auto px-6 py-12 space-y-4">
      <div className="skeleton h-8 rounded-xl w-2/3" />
      <div className="skeleton aspect-video rounded-2xl mt-6" />
      <div className="space-y-2 mt-6">{[...Array(4)].map((_,i)=><div key={i} className="skeleton h-4 rounded" />)}</div>
    </div>
  )

  if (error || !data) return (
    <div className="max-w-3xl mx-auto px-6 py-20 text-center">
      <p className="text-lg font-semibold mb-4" style={{color:'var(--text-secondary)'}}>Content not found</p>
      <Link to={back} className="btn-primary inline-flex"><ArrowLeft className="w-4 h-4" /> Go back</Link>
    </div>
  )

  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-12">
      <Link to={back} className="btn-ghost text-sm mb-6 inline-flex"><ArrowLeft className="w-4 h-4" /> Back</Link>

      {/* Cover / Thumbnail */}
      {(data.coverImage?.url || data.thumbnail?.url) && (
        <img src={data.coverImage?.url || data.thumbnail?.url} alt={data.title}
          className="w-full rounded-2xl mb-6 object-cover"
          style={{ maxHeight: 400, border:'1px solid rgba(255,255,255,0.08)', boxShadow:'0 20px 60px rgba(0,0,0,0.6)' }} />
      )}

      <h1 className="section-title mb-4">{data.title}</h1>

      {data.artist && <p style={{color:'var(--text-secondary)',marginBottom:8}}>{data.artist}</p>}
      {data.author?.name && <p style={{color:'var(--text-muted)',fontSize:13,marginBottom:8}}>By {data.author.name}</p>}
      {data.description && <p style={{color:'var(--text-secondary)',lineHeight:1.75,marginBottom:16}}>{data.description}</p>}
      {data.content && (
        <div style={{color:'var(--text-secondary)',lineHeight:1.8}} dangerouslySetInnerHTML={{__html:data.content}} />
      )}
      {data.audioFile?.url && (
        <div className="mt-6">
          <audio controls src={data.audioFile.url} style={{width:'100%'}} />
        </div>
      )}
    </div>
  )
}
