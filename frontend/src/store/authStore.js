import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authService } from '../services/authService.js';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      // State
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // Actions
      login: async (credentials) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authService.login(credentials);
          if (response.success) {
            set({
              user: response.data.user,
              isAuthenticated: true,
              isLoading: false,
            });
            return response;
          }
        } catch (error) {
          const errorMessage = error.response?.data?.error || 'Login failed';
          set({ error: errorMessage, isLoading: false });
          throw error;
        }
      },

      register: async (userData) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authService.register(userData);
          if (response.success) {
            set({
              user: response.data.user,
              isAuthenticated: true,
              isLoading: false,
            });
            return response;
          }
        } catch (error) {
          const errorMessage = error.response?.data?.error || 'Registration failed';
          set({ error: errorMessage, isLoading: false });
          throw error;
        }
      },

      logout: async () => {
        set({ isLoading: true });
        try {
          await authService.logout();
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        } catch {
          // Even if logout fails on server, clear local state
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        }
      },

      getProfile: async () => {
        set({ isLoading: true, error: null });
        try {
          const response = await authService.getProfile();
          if (response.success) {
            set({
              user: response.data.user,
              isAuthenticated: true,
              isLoading: false,
            });
            return response;
          }
        } catch (error) {
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: error.response?.data?.error || 'Failed to get profile',
          });
          throw error;
        }
      },

      updateProfile: async (profileData) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authService.updateProfile(profileData);
          if (response.success) {
            set({
              user: response.data.user,
              isLoading: false,
            });
            return response;
          }
        } catch (error) {
          const errorMessage = error.response?.data?.error || 'Profile update failed';
          set({ error: errorMessage, isLoading: false });
          throw error;
        }
      },

      changePassword: async (passwordData) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authService.changePassword(passwordData);
          set({ isLoading: false });
          return response;
        } catch (error) {
          const errorMessage = error.response?.data?.error || 'Password change failed';
          set({ error: errorMessage, isLoading: false });
          throw error;
        }
      },

      linkChild: async (childData) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authService.linkChild(childData);
          if (response.success) {
            // Refresh user profile to get updated children list
            await get().getProfile();
          }
          set({ isLoading: false });
          return response;
        } catch (error) {
          const errorMessage = error.response?.data?.error || 'Failed to link child';
          set({ error: errorMessage, isLoading: false });
          throw error;
        }
      },

      clearError: () => set({ error: null }),

      // Check if user is a parent
      isParent: () => {
        const { user } = get();
        return user?.role === 'parent';
      },

      // Check if user is a child
      isChild: () => {
        const { user } = get();
        return user?.role === 'child';
      },

      // Get children list (for parent users)
      getChildren: () => {
        const { user } = get();
        return user?.children || [];
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);