import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import useAuthStore from './store/authStore'

// Public
import PublicLayout   from './components/layout/PublicLayout'
import HomePage       from './pages/public/HomePage'
import MusicPage      from './pages/public/MusicPage'
import MusicDetailPage from './pages/public/MusicDetailPage'
import VideosPage     from './pages/public/VideosPage'
import VideoDetailPage from './pages/public/VideoDetailPage'
import BlogPage       from './pages/public/BlogPage'
import BlogPostPage   from './pages/public/BlogPostPage'

// Admin
import AdminLayout    from './components/layout/AdminLayout'
import LoginPage      from './pages/admin/LoginPage'
import DashboardPage  from './pages/admin/DashboardPage'
import AdminMusicPage from './pages/admin/AdminMusicPage'
import AdminVideosPage from './pages/admin/AdminVideosPage'
import AdminBlogPage  from './pages/admin/AdminBlogPage'
import AdminUsersPage from './pages/admin/AdminUsersPage'
import AdminSettingsPage from './pages/admin/AdminSettingsPage'

/** Must be logged in */
function ProtectedRoute({ children }) {
  const { isAuthenticated, token } = useAuthStore()
  if (!isAuthenticated || !token) return <Navigate to="/admin/login" replace />
  return children
}

/** Redirect logged-in users away from login */
function AuthRoute({ children }) {
  const { isAuthenticated, token } = useAuthStore()
  if (isAuthenticated && token) return <Navigate to="/admin/dashboard" replace />
  return children
}

/**
 * Role-gated route — redirects to dashboard if user lacks required role.
 * roles = array of allowed roles, e.g. ['super_admin', 'admin']
 */
function RoleRoute({ children, roles }) {
  const { admin } = useAuthStore()
  if (!admin || !roles.includes(admin.role)) {
    return <Navigate to="/admin/dashboard" replace />
  }
  return children
}

export default function App() {
  const { initAuth } = useAuthStore()
  useEffect(() => { initAuth() }, [initAuth])

  return (
    <Routes>
      {/* ─── Public ─── */}
      <Route element={<PublicLayout />}>
        <Route path="/"           element={<HomePage />} />
        <Route path="/music"      element={<MusicPage />} />
        <Route path="/music/:id"  element={<MusicDetailPage />} />
        <Route path="/videos"     element={<VideosPage />} />
        <Route path="/videos/:id" element={<VideoDetailPage />} />
        <Route path="/blog"       element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
      </Route>

      {/* ─── Auth ─── */}
      <Route path="/admin/login" element={<AuthRoute><LoginPage /></AuthRoute>} />

      {/* ─── Admin (protected) ─── */}
      <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />

        {/* Content — all roles (super_admin, admin, editor) can access */}
        <Route path="music"   element={<AdminMusicPage />} />
        <Route path="videos"  element={<AdminVideosPage />} />
        <Route path="blog"    element={<AdminBlogPage />} />

        {/* Users — editors are NOT allowed; redirect to dashboard */}
        <Route
          path="users"
          element={
            <RoleRoute roles={['super_admin', 'admin']}>
              <AdminUsersPage />
            </RoleRoute>
          }
        />

        {/* Settings — all roles */}
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      {/* ─── 404 ─── */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
