import React, { useState } from 'react';

const FAQ: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const faqs = [
    {
      q: "Is Invoiced really free?",
      a: "Yes, completely free. No hidden charges, no subscription, no credit card needed. Create and download as many invoices as you want.",
      tag: "Pricing"
    },
    {
      q: "Do I need to create an account?",
      a: "No signup required. Just open the app, fill in your details and download your invoice. Simple as that.",
      tag: "Account"
    },
    {
      q: "Can I use both Naira and Dollars?",
      a: "Yes. Toggle between NGN and USD at any time. Perfect for freelancers who work with both local and international clients.",
      tag: "Currency"
    },
    {
      q: "Will my invoice data be saved?",
      a: "Your data stays on your device only. We don't store anything on our servers so your business information stays private.",
      tag: "Privacy"
    },
    {
      q: "Can I add my business logo?",
      a: "Yes. Upload your business logo and it will appear on your invoice just like a professional document.",
      tag: "Branding"
    },
    {
      q: "What format does it download in?",
      a: "Your invoice downloads as a clean PDF file you can send via email, WhatsApp or any platform.",
      tag: "Format"
    }
  ];

  return (
    <section id="faq" className="relative bg-[#0A0F1E] py-20 sm:py-32 overflow-hidden">
      <style>
        {`
          @keyframes fadeInUpFAQ {
            from { opacity: 0; transform: translateY(15px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in-up-faq {
            animation: fadeInUpFAQ 0.4s ease-out forwards;
          }
        `}
      </style>

      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[32rem] h-[32rem] sm:w-[40rem] sm:h-[40rem] bg-[#3B82F6]/[0.08] rounded-full blur-3xl z-0 pointer-events-none"></div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 sm:mb-20">
          <p className="text-[#3B82F6] font-semibold tracking-widest uppercase text-sm mb-3">
            FAQ
          </p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
            Got Questions?
          </h2>
          <p className="text-base sm:text-lg text-[#9CA3AF]">
            Everything you need to know about Invoiced.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-12 items-stretch">
          
          {/* LEFT SIDE: Question List */}
          <div className="w-full lg:w-[40%] flex flex-col space-y-2">
            {faqs.map((faq, index) => {
              const isActive = activeIndex === index;
              return (
                <button
                  key={index}
                  onClick={() => setActiveIndex(index)}
                  className={`w-full text-left px-5 py-4 rounded-lg transition-all duration-200 focus:outline-none ${
                    isActive 
                      ? 'bg-[#111827] border-l-[3px] border-[#3B82F6] text-[#3B82F6]' 
                      : 'bg-transparent border-l-[3px] border-transparent text-[#9CA3AF] hover:text-white hover:bg-[#111827]/50'
                  }`}
                >
                  <span className="text-base sm:text-lg font-medium">
                    {faq.q}
                  </span>
                </button>
              );
            })}
          </div>

          {/* RIGHT SIDE: Glowing Answer Card */}
          <div className="w-full lg:w-[60%] flex mt-6 lg:mt-0">
             <div 
               className="w-full border border-[#1F2937] rounded-xl p-8 sm:p-12 flex flex-col relative overflow-hidden shadow-[0_0_40px_rgba(59,130,246,0.05)]"
               style={{ background: 'linear-gradient(135deg, #111827 0%, #0f172a 100%)' }}
             >
               <div key={activeIndex} className="animate-fade-in-up-faq flex flex-col h-full">
                 <div className="text-[#3B82F6] opacity-30 text-7xl sm:text-8xl font-serif leading-none mb-4 mt-[-1rem]">
                   "
                 </div>
                 <p className="text-white font-medium text-xl sm:text-2xl leading-relaxed mb-10 flex-1">
                   {faqs[activeIndex].a}
                 </p>
                 <div className="self-start px-4 py-1.5 bg-[#3B82F6]/10 text-[#3B82F6] text-xs font-bold rounded-full uppercase tracking-wider">
                   {faqs[activeIndex].tag}
                 </div>
               </div>
             </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default FAQ;
