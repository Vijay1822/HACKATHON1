import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { mockApi } from './useMockApi';
import type { User, UserRole } from '@/types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  hasRole: (roles: UserRole[]) => boolean;
}

interface RegisterData {
  email: string;
  password: string;
  name: string;
  role?: UserRole;
  companyName?: string;
  phone?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchUser();
    } else {
      setIsLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const userData = await mockApi.getMe(token!);
      setUser(userData);
    } catch (error) {
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    const data = await mockApi.login(email, password);
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('token', data.token);
  };

  const register = async (data: RegisterData) => {
    const result = await mockApi.register(data);
    setToken(result.token);
    setUser(result.user);
    localStorage.setItem('token', result.token);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
  };

  const hasRole = (roles: UserRole[]) => {
    return user ? roles.includes(user.role) : false;
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, isLoading, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function useApi() {
  const { user } = useAuth();

  const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
    const path = url.replace('/api', '');
    const method = options.method || 'GET';
    const body = options.body ? JSON.parse(options.body as string) : undefined;

    // Route to appropriate mock API function
    if (path === '/auth/me') {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Not authenticated');
      return mockApi.getMe(token);
    }

    if (path === '/users') {
      if (method === 'GET') return mockApi.getUsers();
      if (method === 'PATCH') {
        const id = url.split('/').pop();
        return mockApi.updateUser(id!, body);
      }
      if (method === 'DELETE') {
        const id = url.split('/').pop();
        return mockApi.deleteUser(id!);
      }
    }

    if (path === '/applications') {
      if (method === 'GET') return mockApi.getApplications(user?.id, user?.role);
      if (method === 'POST') return mockApi.createApplication(body, user?.id!);
    }

    if (path.startsWith('/applications/')) {
      const parts = path.split('/');
      const id = parts[2];
      
      if (parts[3] === 'documents') {
        if (method === 'GET') return mockApi.getDocuments(id);
      }
      
      if (parts[3] === 'notes') {
        if (method === 'POST') {
          return mockApi.addCreditNote(id, body.note, body.riskImpact, user?.id!, user?.name!);
        }
      }
      
      if (parts[3] === 'report') {
        if (method === 'GET') return mockApi.generateReport(id, user?.name!);
      }

      if (method === 'GET') return mockApi.getApplication(id);
      if (method === 'PATCH') return mockApi.updateApplication(id, body, user?.id);
    }

    if (path === '/notifications') {
      if (method === 'GET') return mockApi.getNotifications(user?.id!);
    }

    if (path.startsWith('/notifications/') && path.endsWith('/read')) {
      const id = path.split('/')[2];
      if (method === 'PATCH') return mockApi.markNotificationRead(id);
    }

    if (path === '/news') {
      if (method === 'GET') return mockApi.getNews();
      if (method === 'POST') return mockApi.createNews(body);
    }

    if (path === '/dashboard/stats') {
      if (method === 'GET') return mockApi.getDashboardStats(user?.id!, user?.role!);
    }

    if (path === '/analytics/applications') {
      if (method === 'GET') return mockApi.getAnalytics();
    }

    throw new Error(`Unhandled API endpoint: ${url}`);
  };

  return { fetchWithAuth };
}
