import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '../services/api'

const useAuthStore = create(
  persist(
    (set, get) => ({
      admin: null,
      token: null,
      refreshToken: null,
      isLoading: false,
      isAuthenticated: false,

      login: async (email, password) => {
        set({ isLoading: true })
        try {
          const response = await api.post('/auth/login', { email, password })
          const { token, refreshToken, admin } = response.data
          
          set({
            admin,
            token,
            refreshToken,
            isAuthenticated: true,
            isLoading: false,
          })

          // Set default auth header
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`
          
          return { success: true }
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },

      logout: async () => {
        try {
          await api.post('/auth/logout')
        } catch (e) {
          // Silent fail
        }
        delete api.defaults.headers.common['Authorization']
        set({ admin: null, token: null, refreshToken: null, isAuthenticated: false })
      },

      refreshAccessToken: async () => {
        const { refreshToken } = get()
        if (!refreshToken) throw new Error('No refresh token')
        
        const response = await api.post('/auth/refresh', { refreshToken })
        const { token, refreshToken: newRefreshToken } = response.data
        
        set({ token, refreshToken: newRefreshToken })
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`
        return token
      },

      setAdmin: (admin) => set({ admin }),

      initAuth: () => {
        const { token } = get()
        if (token) {
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        admin: state.admin,
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)

export default useAuthStore
