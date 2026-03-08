import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { Toaster } from '@/components/ui/sonner';

// Layouts
import MainLayout from '@/components/layout/MainLayout';
import AuthLayout from '@/components/layout/AuthLayout';

// Auth Pages
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';

// Dashboard Pages
import AdminDashboard from '@/pages/dashboard/AdminDashboard';
import OfficerDashboard from '@/pages/dashboard/OfficerDashboard';
import CorporateDashboard from '@/pages/dashboard/CorporateDashboard';

// Application Pages
import Applications from '@/pages/applications/Applications';
import ApplicationDetail from '@/pages/applications/ApplicationDetail';
import NewApplication from '@/pages/applications/NewApplication';

// Other Pages
import Users from '@/pages/admin/Users';
import Analytics from '@/pages/analytics/Analytics';
import News from '@/pages/news/News';
import Settings from '@/pages/settings/Settings';

// Protected Route Component
function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

// Role-based Dashboard Redirect
function Dashboard() {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  switch (user.role) {
    case 'admin':
      return <AdminDashboard />;
    case 'credit_officer':
      return <OfficerDashboard />;
    case 'corporate':
      return <CorporateDashboard />;
    default:
      return <Navigate to="/login" replace />;
  }
}

function AppRoutes() {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Protected Routes */}
      <Route element={<MainLayout />}>
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        
        {/* Application Routes */}
        <Route path="/applications" element={
          <ProtectedRoute>
            <Applications />
          </ProtectedRoute>
        } />
        <Route path="/applications/new" element={
          <ProtectedRoute roles={['corporate']}>
            <NewApplication />
          </ProtectedRoute>
        } />
        <Route path="/applications/:id" element={
          <ProtectedRoute>
            <ApplicationDetail />
          </ProtectedRoute>
        } />

        {/* Admin Routes */}
        <Route path="/users" element={
          <ProtectedRoute roles={['admin']}>
            <Users />
          </ProtectedRoute>
        } />

        {/* Analytics Routes */}
        <Route path="/analytics" element={
          <ProtectedRoute roles={['admin', 'credit_officer']}>
            <Analytics />
          </ProtectedRoute>
        } />

        {/* News Routes */}
        <Route path="/news" element={
          <ProtectedRoute>
            <News />
          </ProtectedRoute>
        } />

        {/* Settings */}
        <Route path="/settings" element={
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        } />
      </Route>

      {/* Default Redirect */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
        <Toaster position="top-right" />
      </Router>
    </AuthProvider>
  );
}

export default App;
