import React from 'react';
import { Router, Route, Switch, Redirect } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Navigation } from '@/components/Navigation';
import { HomePage } from '@/pages/HomePage';
import { ExamPage } from '@/pages/ExamPage';
import { ResultsPage } from '@/pages/ResultsPage';
import { AdminLoginPage } from '@/pages/AdminLoginPage';
import { AdminDashboardPage } from '@/pages/AdminDashboardPage';
import { api } from '@/lib/utils';

// Protected Route Component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { data: authStatus, isLoading } = useQuery({
    queryKey: ['auth-status'],
    queryFn: api.admin.getStatus,
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>กำลังตรวจสอบสิทธิ์...</p>
        </div>
      </div>
    );
  }

  if (!authStatus?.isAuthenticated) {
    return <Redirect to="/admin/login" />;
  }

  return <>{children}</>;
}

// Layout Component
function Layout({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  
  const logoutMutation = useMutation({
    mutationFn: api.admin.logout,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth-status'] });
      queryClient.clear(); // Clear all cached data
    },
  });

  const handleLogout = () => {
    if (confirm('คุณแน่ใจว่าต้องการออกจากระบบ?')) {
      logoutMutation.mutate();
    }
  };

  return (
    <div className="min-h-screen bg-background font-sarabun">
      <Navigation onLogout={handleLogout} />
      <main>{children}</main>
    </div>
  );
}

// Error Boundary Component
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
          <div className="text-center max-w-md">
            <div className="mb-4">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h1 className="text-xl font-bold text-gray-900 mb-2">เกิดข้อผิดพลาด</h1>
              <p className="text-gray-600 mb-4">
                ขออภัย มีข้อผิดพลาดเกิดขึ้นในระบบ
              </p>
              <button
                onClick={() => window.location.reload()}
                className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90 transition-colors"
              >
                โหลดหน้าใหม่
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Main App Component
function App() {
  return (
    <ErrorBoundary>
      <Router>
        <Switch>
          {/* Admin Login - No Layout */}
          <Route path="/admin/login">
            <AdminLoginPage />
          </Route>

          {/* Protected Admin Routes */}
          <Route path="/admin">
            <ProtectedRoute>
              <Layout>
                <AdminDashboardPage />
              </Layout>
            </ProtectedRoute>
          </Route>

          {/* Public Routes with Layout */}
          <Route path="/exam">
            <Layout>
              <ExamPage />
            </Layout>
          </Route>

          <Route path="/results">
            <Layout>
              <ResultsPage />
            </Layout>
          </Route>

          <Route path="/">
            <Layout>
              <HomePage />
            </Layout>
          </Route>

          {/* 404 Route */}
          <Route>
            <Layout>
              <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="text-center">
                  <div className="mb-4">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.513.64-6.397 1.746" />
                      </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">ไม่พบหน้าที่ต้องการ</h1>
                    <p className="text-gray-600 mb-6">
                      ขออภัย ไม่พบหน้าที่คุณกำลังค้นหา
                    </p>
                    <a
                      href="/"
                      className="bg-primary text-white px-6 py-2 rounded-md hover:bg-primary/90 transition-colors inline-flex items-center"
                    >
                      กลับหน้าหลัก
                    </a>
                  </div>
                </div>
              </div>
            </Layout>
          </Route>
        </Switch>
      </Router>
    </ErrorBoundary>
  );
}

export default App;