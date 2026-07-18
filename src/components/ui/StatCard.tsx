import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: string;
  accent?: string;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, icon, accent = 'text-[#3B82F6]' }) => (
  <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-6 shadow-lg shadow-black/10">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-[#9CA3AF] text-sm font-medium mb-1">{label}</p>
        <p className={`text-2xl font-bold text-white ${accent}`}>{value}</p>
      </div>
      {icon && <span className="text-2xl">{icon}</span>}
    </div>
  </div>
);

export default StatCard;
