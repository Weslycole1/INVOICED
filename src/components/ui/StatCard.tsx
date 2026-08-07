import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: string;
  accent?: string;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, icon, accent = 'text-[#3B82F6]' }) => (
  <div className="rounded-2xl border border-[#1F2937] bg-[#111827]/85 p-5 shadow-[0_20px_60px_rgba(2,6,23,0.28)] sm:p-6">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="mb-1 text-sm font-medium text-[#9CA3AF]">{label}</p>
        <p className={`text-2xl font-bold text-white ${accent}`}>{value}</p>
      </div>
      {icon && <span className="text-2xl leading-none">{icon}</span>}
    </div>
  </div>
);

export default StatCard;
