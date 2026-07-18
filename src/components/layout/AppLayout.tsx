import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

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

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#0A0F1E] flex flex-col font-sans">
      <div className="bg-[#060B18] border-b border-[#1F2937] sticky top-0 z-50">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-xl font-bold text-white hover:opacity-80 transition-opacity">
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

          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-sm text-[#9CA3AF] truncate max-w-[150px]">
              {user?.email}
            </span>
            <button
              onClick={handleLogout}
              className="text-sm text-[#9CA3AF] hover:text-white border border-[#374151] hover:border-[#3B82F6] rounded-lg px-3 py-1.5 transition-colors"
            >
              Logout
            </button>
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

      <main className="flex-1 max-w-screen-2xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {(title || actions) && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            {title && <h1 className="text-2xl font-bold text-white">{title}</h1>}
            {actions && <div className="flex items-center gap-3">{actions}</div>}
          </div>
        )}
        {children}
      </main>
    </div>
  );
};

export default AppLayout;
