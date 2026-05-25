import React from 'react';
import { useNavigate } from 'react-router-dom';

const CTA: React.FC = () => {
  const navigate = useNavigate();
  return (
    <section className="relative bg-gradient-to-b from-[#0f172a] to-[#0A0F1E] py-24 sm:py-32 overflow-hidden border-t border-[#1F2937]/50">
      {/* Background Glows */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 -translate-x-1/3 w-80 h-80 sm:w-96 sm:h-96 bg-[#3B82F6]/15 rounded-full blur-3xl z-0 pointer-events-none"></div>
      <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/3 w-80 h-80 sm:w-96 sm:h-96 bg-[#8B5CF6]/15 rounded-full blur-3xl z-0 pointer-events-none"></div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white tracking-tight mb-6">
          Ready to Get Paid Like a Pro?
        </h2>
        <p className="text-lg sm:text-xl text-[#9CA3AF] mb-10 max-w-2xl mx-auto leading-relaxed">
          Join thousands of Nigerian freelancers already using Invoiced to bill clients faster.
        </p>

        <button 
          onClick={() => navigate('/invoice')}
          className="bg-[#3B82F6] hover:bg-[#2563EB] text-white px-10 py-4 sm:px-12 sm:py-5 rounded-full text-lg font-bold transition-all duration-300 shadow-xl shadow-blue-900/20 mb-8 hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-900/40"
        >
          Create Your Free Invoice Now
        </button>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-8 text-sm text-[#9CA3AF] font-medium">
          <div className="flex items-center">
            <span className="mr-2 text-white">✓</span> Free forever
          </div>
          <div className="flex items-center">
            <span className="mr-2 text-white">✓</span> No signup
          </div>
          <div className="flex items-center">
            <span className="mr-2 text-white">✓</span> Download in seconds
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
