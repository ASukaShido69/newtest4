import React from 'react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Home, BookOpen, BarChart3, Settings, LogOut } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/utils';

interface NavigationProps {
  onLogout?: () => void;
}

export function Navigation({ onLogout }: NavigationProps) {
  const [location] = useLocation();
  
  const { data: authStatus } = useQuery({
    queryKey: ['auth-status'],
    queryFn: api.admin.getStatus,
    retry: false,
  });

  const navItems = [
    { path: '/', icon: Home, label: 'หน้าหลัก' },
    { path: '/exam', icon: BookOpen, label: 'เริ่มสอบ' },
    { path: '/results', icon: BarChart3, label: 'ผลสอบ' },
  ];

  const adminNavItems = [
    { path: '/admin', icon: Settings, label: 'จัดการระบบ' },
  ];

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-primary">Leo Exam</span>
            </div>
          </Link>

          {/* Navigation Items */}
          <div className="hidden md:flex items-center space-x-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.path;
              
              return (
                <Link key={item.path} href={item.path}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    size="sm"
                    className="flex items-center space-x-2"
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Button>
                </Link>
              );
            })}

            {/* Admin Navigation */}
            {authStatus?.isAuthenticated &&
              adminNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.startsWith(item.path);
                
                return (
                  <Link key={item.path} href={item.path}>
                    <Button
                      variant={isActive ? "default" : "ghost"}
                      size="sm"
                      className="flex items-center space-x-2"
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </Button>
                  </Link>
                );
              })}

            {/* Admin Actions */}
            {authStatus?.isAuthenticated ? (
              <Button
                variant="outline"
                size="sm"
                onClick={onLogout}
                className="flex items-center space-x-2"
              >
                <LogOut className="h-4 w-4" />
                <span>ออกจากระบบ</span>
              </Button>
            ) : (
              <Link href="/admin/login">
                <Button variant="outline" size="sm">
                  เข้าสู่ระบบ
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Button variant="ghost" size="sm">
              <BookOpen className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden bg-gray-50 border-t">
        <div className="grid grid-cols-4 gap-1 p-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.path;
            
            return (
              <Link key={item.path} href={item.path}>
                <button
                  className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-primary text-white'
                      : 'text-muted-foreground hover:bg-gray-100'
                  }`}
                >
                  <Icon className="h-5 w-5 mb-1" />
                  <span className="text-xs">{item.label}</span>
                </button>
              </Link>
            );
          })}
          
          {authStatus?.isAuthenticated && (
            <Link href="/admin">
              <button
                className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
                  location.startsWith('/admin')
                    ? 'bg-primary text-white'
                    : 'text-muted-foreground hover:bg-gray-100'
                }`}
              >
                <Settings className="h-5 w-5 mb-1" />
                <span className="text-xs">จัดการ</span>
              </button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}