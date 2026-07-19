import React from 'react';
import { useNavigate } from 'react-router-dom';
import { buttonPrimaryClass, buttonSecondaryClass } from '../ui/formStyles';

const Hero: React.FC = () => {
  const navigate = useNavigate();
  return (
    <section className="relative bg-[#0A0F1E] py-24 sm:py-32 flex flex-col items-center justify-center text-center px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#3B82F6]/20 rounded-full blur-3xl z-0 pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-72 h-72 bg-[#06B6D4]/15 rounded-full blur-3xl z-0 pointer-events-none"></div>

      <div className="relative z-10 max-w-4xl mx-auto">
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white tracking-tight mb-6">
          Create <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3B82F6] to-[#06B6D4]">Professional Invoices</span> in Minutes
        </h1>
        <p className="text-lg sm:text-xl text-[#9CA3AF] mb-10 max-w-2xl mx-auto leading-relaxed">
          The simplest way for Nigerian freelancers and businesses to create, send and download clean invoices — in Naira or Dollars.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
          <button
            onClick={() => navigate('/invoice')}
            className={`${buttonPrimaryClass} w-full sm:w-auto rounded-full px-8 py-3.5`}
          >
            Create Invoice Free
          </button>
          <button className={`${buttonSecondaryClass} w-full sm:w-auto rounded-full border-white bg-transparent px-8 py-3.5 text-white hover:bg-white/10 hover:text-white`}>
            See How It Works
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-6 text-sm text-[#9CA3AF] font-medium">
          <div className="flex items-center">
            <span className="mr-1.5 text-white">✓</span> Free forever
          </div>
          <div className="flex items-center">
            <span className="mr-1.5 text-white">✓</span> No signup needed
          </div>
          <div className="flex items-center">
            <span className="mr-1.5 text-white">✓</span> NGN & USD supported
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
