import React from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

const EmptyState: React.FC<EmptyStateProps> = ({ title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
    <div className="text-4xl mb-4">📭</div>
    <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
    <p className="text-[#9CA3AF] text-sm max-w-sm mb-6">{description}</p>
    {action}
  </div>
);

export default EmptyState;
