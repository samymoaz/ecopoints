import { useQuery } from "@tanstack/react-query";
import type { User } from "@shared/schema";

export function useAuth() {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const { data: user, isLoading } = useQuery<User | null>({
    queryKey: ["/api/auth/user", token],
    queryFn: async () => {
      if (!token) {
        return null;
      }

      try {
        const res = await fetch('/api/auth/user', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          // Token is invalid, clear it
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          return null;
        }

        return res.json();
      } catch (error) {
        console.error('Failed to fetch user:', error);
        return null;
      }
    },
    enabled: !!token,
    retry: false,
  });

  return {
    user: user || null,
    isLoading,
    isAuthenticated: !!user && !!token,
  };
}
