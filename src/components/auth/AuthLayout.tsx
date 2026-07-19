import React from 'react';
import { Link } from 'react-router-dom';

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children, title, subtitle }) => (
  <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.18),_transparent_35%),linear-gradient(135deg,_#060b18_0%,_#0a0f1e_100%)] flex flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
    <Link to="/" className="mb-6 flex items-center gap-2 text-xl font-bold text-white transition-opacity hover:opacity-80 sm:mb-8">
      <span className="text-2xl">🧾</span>
      <span>Invoiced</span>
    </Link>

    <div className="w-full max-w-md rounded-2xl border border-[#1F2937] bg-[#0F172A]/90 p-6 shadow-[0_20px_80px_rgba(2,6,23,0.35)] backdrop-blur sm:p-8">
      <h1 className="mb-2 text-2xl font-bold text-white">{title}</h1>
      {subtitle && <p className="mb-6 text-sm text-[#9CA3AF]">{subtitle}</p>}
      {!subtitle && <div className="mb-6" />}
      {children}
    </div>
  </div>
);

export default AuthLayout;
