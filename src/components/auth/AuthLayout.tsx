import React from 'react';
import { Link } from 'react-router-dom';

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children, title, subtitle }) => (
  <div className="min-h-screen bg-[#0A0F1E] flex flex-col items-center justify-center px-4 py-12">
    <Link to="/" className="flex items-center gap-2 text-xl font-bold text-white mb-8 hover:opacity-80 transition-opacity">
      <span className="text-2xl">🧾</span>
      <span>Invoiced</span>
    </Link>

    <div className="w-full max-w-md bg-[#111827] border border-[#1F2937] rounded-xl p-8 shadow-lg shadow-black/20">
      <h1 className="text-2xl font-bold text-white mb-2">{title}</h1>
      {subtitle && <p className="text-[#9CA3AF] text-sm mb-6">{subtitle}</p>}
      {!subtitle && <div className="mb-6" />}
      {children}
    </div>
  </div>
);

export default AuthLayout;
