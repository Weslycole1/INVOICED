import React from 'react';

const Features: React.FC = () => {
  const featureList = [
    {
      icon: "🧾",
      title: "Instant PDF Download",
      description: "Generate and download your invoice as a clean PDF in one click"
    },
    {
      icon: "💱",
      title: "NGN & USD Support",
      description: "Switch between Naira and Dollars based on your client's currency"
    },
    {
      icon: "✏️",
      title: "Fully Customizable",
      description: "Add your business name, logo, items, tax and notes easily"
    },
    {
      icon: "⚡",
      title: "No Signup Required",
      description: "Jump straight in and create your invoice without creating an account"
    },
    {
      icon: "📱",
      title: "Works on Any Device",
      description: "Optimized for mobile, tablet and desktop screens"
    },
    {
      icon: "🔒",
      title: "Private & Secure",
      description: "Your invoice data stays on your device, never stored on any server"
    }
  ];

  return (
    <section id="features" className="relative bg-[#0A0F1E] py-20 sm:py-32 overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#3B82F6]/10 rounded-full blur-3xl z-0 pointer-events-none"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-[#3B82F6] font-semibold tracking-wide uppercase text-sm mb-3">
            WHY INVOICED?
          </p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
            Everything a Freelancer Needs
          </h2>
          <p className="text-base sm:text-lg text-[#9CA3AF]">
            No stress, no complicated tools. Just clean invoices that get you paid.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {featureList.map((feature, index) => (
            <div
              key={index}
              className="border border-[#1F2937] rounded-xl p-6 sm:p-8 hover:border-[#3B82F6] hover:shadow-[0_0_20px_rgba(59,130,246,0.15)] transition-all duration-300 flex flex-col group"
              style={{ background: 'linear-gradient(135deg, #111827 0%, #0f172a 100%)' }}
            >
              <div className="mb-6 inline-block">
                <div className="w-16 h-16 bg-[#3B82F6]/10 rounded-full flex items-center justify-center text-3xl sm:text-4xl transform group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>
              </div>
              <h3 className="text-white font-bold text-lg sm:text-xl mb-3">
                {feature.title}
              </h3>
              <p className="text-[#9CA3AF] text-sm sm:text-base leading-relaxed flex-1">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
