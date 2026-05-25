import React from 'react';

const HowItWorks: React.FC = () => {
  const steps = [
    {
      id: "1",
      title: "Fill Your Details",
      description: "Enter your business info, client name and the services you provided"
    },
    {
      id: "2",
      title: "Add Your Items",
      description: "List your work items, set quantities, prices and choose your currency"
    },
    {
      id: "3",
      title: "Download as PDF",
      description: "Preview your invoice and download a clean professional PDF instantly"
    }
  ];

  return (
    <section id="howitworks" className="relative bg-[#0A0F1E] py-20 sm:py-32 overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#8B5CF6]/10 rounded-full blur-3xl z-0 pointer-events-none"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <p className="text-[#8B5CF6] font-semibold tracking-widest uppercase text-sm mb-3">
            HOW IT WORKS
          </p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
            Create Your Invoice in 3 Simple Steps
          </h2>
          <p className="text-base sm:text-lg text-[#9CA3AF]">
            No learning curve. No account needed. Just results.
          </p>
        </div>

        <div className="flex flex-col md:flex-row items-stretch justify-center gap-6 lg:gap-8 relative">
          {steps.map((step, index) => (
            <React.Fragment key={step.id}>
              {/* Step Card */}
              <div 
                className="flex-1 w-full border border-[#1F2937] rounded-xl p-6 lg:p-8 hover:border-[#8B5CF6]/50 hover:shadow-[0_0_25px_rgba(139,92,246,0.15)] transition-all duration-300 flex flex-col group"
                style={{ background: 'linear-gradient(135deg, #111827 0%, #0f172a 100%)' }}
              >
                <div className="w-14 h-14 bg-[#8B5CF6]/20 border border-[#8B5CF6] rounded-full flex items-center justify-center text-2xl font-bold text-[#8B5CF6] mb-6 shadow-[0_0_15px_rgba(139,92,246,0.2)]">
                  {step.id}
                </div>
                <h3 className="text-white font-bold text-xl mb-3">
                  {step.title}
                </h3>
                <p className="text-[#9CA3AF] leading-relaxed flex-1 text-base">
                  {step.description}
                </p>
              </div>

              {/* Arrow separator (show only between items on desktop) */}
              {index !== steps.length - 1 && (
                <div className="hidden md:flex items-center justify-center flex-shrink-0 text-[#8B5CF6] drop-shadow-[0_0_12px_rgba(139,92,246,0.6)]">
                  <svg className="w-8 h-8 lg:w-10 lg:h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
