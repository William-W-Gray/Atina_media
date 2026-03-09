import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import useAuthStore from './store/authStore'

// Public Pages
import PublicLayout from './components/layout/PublicLayout'
import HomePage from './pages/public/HomePage'
import MusicPage from './pages/public/MusicPage'
import MusicDetailPage from './pages/public/MusicDetailPage'
import VideosPage from './pages/public/VideosPage'
import VideoDetailPage from './pages/public/VideoDetailPage'
import BlogPage from './pages/public/BlogPage'
import BlogPostPage from './pages/public/BlogPostPage'

// Admin Pages
import AdminLayout from './components/layout/AdminLayout'
import LoginPage from './pages/admin/LoginPage'
import DashboardPage from './pages/admin/DashboardPage'
import AdminMusicPage from './pages/admin/AdminMusicPage'
import AdminVideosPage from './pages/admin/AdminVideosPage'
import AdminBlogPage from './pages/admin/AdminBlogPage'
import AdminUsersPage from './pages/admin/AdminUsersPage'
import AdminSettingsPage from './pages/admin/AdminSettingsPage'

// Protected Route wrapper
function ProtectedRoute({ children }) {
  const { isAuthenticated, token } = useAuthStore()
  if (!isAuthenticated || !token) {
    return <Navigate to="/admin/login" replace />
  }
  return children
}

// Redirect if already logged in
function AuthRoute({ children }) {
  const { isAuthenticated, token } = useAuthStore()
  if (isAuthenticated && token) {
    return <Navigate to="/admin/dashboard" replace />
  }
  return children
}

export default function App() {
  const { initAuth } = useAuthStore()

  useEffect(() => {
    initAuth()
  }, [initAuth])

  return (
    <Routes>
      {/* ─── Public Routes ─── */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/music" element={<MusicPage />} />
        <Route path="/music/:id" element={<MusicDetailPage />} />
        <Route path="/videos" element={<VideosPage />} />
        <Route path="/videos/:id" element={<VideoDetailPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
      </Route>

      {/* ─── Admin Auth ─── */}
      <Route
        path="/admin/login"
        element={<AuthRoute><LoginPage /></AuthRoute>}
      />

      {/* ─── Admin Protected Routes ─── */}
      <Route
        path="/admin"
        element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="music" element={<AdminMusicPage />} />
        <Route path="videos" element={<AdminVideosPage />} />
        <Route path="blog" element={<AdminBlogPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      {/* ─── 404 Fallback ─── */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
