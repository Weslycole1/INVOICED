import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { buttonPrimaryClass, buttonSecondaryClass } from '../ui/formStyles';

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
  actions?: React.ReactNode;
}

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: '📊' },
  { path: '/invoices', label: 'Invoices', icon: '🧾' },
  { path: '/customers', label: 'Customers', icon: '👥' },
  { path: '/analytics', label: 'Analytics', icon: '📈' },
  { path: '/invoice', label: 'New Invoice', icon: '➕' },
];

const AppLayout: React.FC<AppLayoutProps> = ({ children, title, actions }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const isAuthenticated = Boolean(user);

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#0A0F1E] flex flex-col font-sans">
      <div className="sticky top-0 z-50 border-b border-[#1F2937] bg-[#060B18]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-screen-2xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center gap-2 text-xl font-bold text-white transition-opacity hover:opacity-80">
            <span className="text-2xl">🧾</span>
            <span>Invoiced</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === item.path || location.pathname.startsWith(item.path + '/')
                    ? 'bg-[#3B82F6]/10 text-[#3B82F6]'
                    : 'text-[#9CA3AF] hover:text-white hover:bg-[#1F2937]'
                }`}
              >
                <span className="mr-1.5">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {isAuthenticated ? (
              <>
                <span className="hidden sm:block max-w-[150px] truncate text-sm text-[#9CA3AF]">
                  {user?.email}
                </span>
                <button
                  onClick={handleLogout}
                  className={`${buttonSecondaryClass} w-auto min-h-[40px] px-3 py-2`}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className={`${buttonSecondaryClass} w-auto min-h-[40px] px-3 py-2`}>
                  Login
                </Link>
                <Link to="/signup" className={`${buttonPrimaryClass} w-auto min-h-[40px] px-3 py-2`}>
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile nav */}
      <div className="lg:hidden bg-[#060B18] border-b border-[#1F2937] overflow-x-auto">
        <div className="flex px-4 gap-1 py-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                location.pathname === item.path
                  ? 'bg-[#3B82F6]/10 text-[#3B82F6]'
                  : 'text-[#9CA3AF]'
              }`}
            >
              {item.icon} {item.label}
            </Link>
          ))}
        </div>
      </div>

      <main className="mx-auto flex w-full max-w-screen-2xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        {(title || actions) && (
          <div className="mb-6 flex flex-col gap-4 sm:mb-8 md:flex-row md:items-center md:justify-between">
            {title && <h1 className="text-2xl font-bold text-white">{title}</h1>}
            {actions && <div className="flex flex-wrap items-center gap-2 sm:gap-3">{actions}</div>}
          </div>
        )}
        {children}
      </main>
    </div>
  );
};

export default AppLayout;
