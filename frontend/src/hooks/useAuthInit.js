import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore.js';

/**
 * Hook to initialize authentication state on app load
 * Checks for stored token and validates user session
 */
export const useAuthInit = () => {
  const { user, isAuthenticated, getProfile } = useAuthStore();

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      
      if (token && !isAuthenticated) {
        try {
          await getProfile();
        } catch (error) {
          // Token is invalid, clear it
          localStorage.removeItem('token');
          console.error('Auth initialization failed:', error);
        }
      }
    };

    initAuth();
  }, [isAuthenticated, getProfile]);

  return { user, isAuthenticated };
};