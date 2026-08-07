import React from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

const EmptyState: React.FC<EmptyStateProps> = ({ title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-[#1F2937] bg-[#111827]/70 px-5 py-12 text-center shadow-[0_20px_60px_rgba(2,6,23,0.3)] sm:px-6 sm:py-16">
    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#3B82F6]/20 bg-[#3B82F6]/10 text-2xl">📭</div>
    <h3 className="mb-2 text-lg font-semibold text-white">{title}</h3>
    <p className="mb-6 max-w-sm text-sm leading-6 text-[#9CA3AF]">{description}</p>
    {action}
  </div>
);

export default EmptyState;
