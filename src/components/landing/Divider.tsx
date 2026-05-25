import React from 'react';

const Divider: React.FC = () => {
  return (
    <div className="relative bg-[#0A0F1E] h-[150px] overflow-hidden flex items-center justify-center w-full">
      
      {/* Left subtle background */}
      <div 
        className="absolute left-0 top-0 h-full w-1/2 pointer-events-none z-0" 
        style={{ background: 'rgba(59,130,246,0.03)' }} 
      />

      {/* Right subtle background */}
      <div 
        className="absolute right-0 top-0 h-full w-1/2 pointer-events-none z-0" 
        style={{ background: 'rgba(139,92,246,0.03)' }} 
      />

      {/* Center large circular gradient blob */}
      <div 
        className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-3xl pointer-events-none z-10"
        style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.12) 0%, rgba(139,92,246,0.08) 40%, transparent 70%)' }}
      />

      {/* Center glowing line */}
      <div 
        className="relative z-20 w-[200px] h-[1px] mx-auto"
        style={{ background: 'linear-gradient(to right, transparent, #3B82F6, #8B5CF6, transparent)' }}
      />

    </div>
  );
};

export default Divider;
