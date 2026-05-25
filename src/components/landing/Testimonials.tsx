import React from 'react';

const Testimonials: React.FC = () => {
  const col1Cards = [
    {
      name: "Tunde Adeyemi",
      role: "Graphic Designer Lagos",
      initials: "TA",
      color: "bg-[#3B82F6]",
      review: "I used to send invoices on WhatsApp as screenshots. Invoiced changed everything.",
    },
    {
      name: "Chioma Okafor",
      role: "Freelance Writer Abuja",
      initials: "CO",
      color: "bg-[#06B6D4]",
      review: "The NGN and USD toggle is everything. I bill local and foreign clients with the same tool.",
    },
    {
      name: "Emeka Nwosu",
      role: "Web Developer Port Harcourt",
      initials: "EN",
      color: "bg-[#8B5CF6]",
      review: "Clean, fast and free. Downloaded my first invoice in under 2 minutes.",
    }
  ];

  const col2Cards = [
    {
      name: "Funmi Adeola",
      role: "UI Designer Lagos",
      initials: "FA",
      color: "bg-[#10B981]",
      review: "Finally a tool built for us. No dollar subscription, no wahala.",
    },
    {
      name: "Segun Bello",
      role: "Photographer Ibadan",
      initials: "SB",
      color: "bg-[#F59E0B]",
      review: "My clients abroad respect me more now. The PDF looks so professional.",
    },
    {
      name: "Amaka Eze",
      role: "Content Creator Enugu",
      initials: "AE",
      color: "bg-[#EF4444]",
      review: "I sent my first invoice in 3 minutes. This thing is too easy.",
    }
  ];

  const StarIcon = () => (
    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
      <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
    </svg>
  );

  const renderCard = (testimonial: any, idx: string | number) => (
    <div 
      key={idx}
      className="border border-[#2d3748] rounded-xl p-6 flex flex-col mb-4 md:mb-6"
      style={{ background: 'linear-gradient(135deg, #1a2235 0%, #131c2e 100%)' }}
    >
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-10 h-10 flex flex-shrink-0 items-center justify-center rounded-full text-white font-bold text-sm shadow-inner ${testimonial.color}`}>
          {testimonial.initials}
        </div>
        <div>
          <h3 className="text-white font-bold text-base leading-tight">
            {testimonial.name}
          </h3>
          <p className="text-[#9CA3AF] text-xs mt-0.5">
            {testimonial.role}
          </p>
        </div>
      </div>
      <p className="text-[#9CA3AF] leading-relaxed flex-1 text-sm italic mb-4">
        "{testimonial.review}"
      </p>
      <div className="flex text-yellow-400 gap-1 mt-auto shrink-0">
        {[...Array(5)].map((_, i) => <StarIcon key={i} />)}
      </div>
    </div>
  );

  return (
    <section id="testimonials" className="bg-[#0A0F1E] py-20 sm:py-32">
      <style>
        {`
          @keyframes scrollUp {
            from { transform: translateY(0); }
            to { transform: translateY(-50%); }
          }
          @keyframes scrollDown {
            from { transform: translateY(-50%); }
            to { transform: translateY(0); }
          }
          .animate-scroll-up {
            animation: scrollUp 20s linear infinite;
          }
          .animate-scroll-down {
            animation: scrollDown 20s linear infinite;
          }
          .animate-scroll-up:hover, .animate-scroll-down:hover {
            animation-play-state: paused;
          }
        `}
      </style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center lg:items-center gap-12 lg:gap-16">
          
          {/* LEFT SIDE (40% width) */}
          <div className="w-full lg:w-2/5 flex flex-col text-center lg:text-left">
            <p className="text-[#06B6D4] font-bold tracking-widest uppercase text-sm mb-4">
              REVIEWS
            </p>
            <h2 className="text-4xl sm:text-5xl lg:text-5xl xl:text-6xl font-extrabold text-white leading-tight mb-6">
              What Nigerian<br />
              Freelancers<br />
              Are Saying.
            </h2>
            <p className="text-lg text-[#9CA3AF] mb-8 lg:mb-12">
              Real people. Real invoices. Real results.
            </p>
            
            <div className="inline-flex items-center justify-center lg:justify-start gap-2 bg-[#111827] border border-[#1F2937] px-5 py-3 rounded-full lg:self-start shadow-md">
              <span className="text-yellow-400 text-lg">⭐</span>
              <span className="text-white font-bold">500+ invoices created</span>
            </div>
          </div>

          {/* RIGHT SIDE (60% width) */}
          <div 
            className="w-full lg:w-3/5 h-[500px] sm:h-[600px] overflow-hidden relative" 
            style={{ 
              WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 10%, black 90%, transparent)',
              maskImage: 'linear-gradient(to bottom, transparent, black 10%, black 90%, transparent)' 
            }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 h-full">
              
              {/* Column 1 - Scrolls Up (Desktop & Mobile combined) */}
              <div className="h-full relative overflow-hidden">
                <div className="animate-scroll-up flex flex-col absolute top-0 left-0 right-0">
                  <div className="hidden sm:contents">
                    {col1Cards.map((card, idx) => renderCard(card, idx))}
                    {col1Cards.map((card, idx) => renderCard(card, `dup-${idx}`))}
                  </div>
                  <div className="sm:hidden contents">
                    {[...col1Cards, ...col2Cards].map((card, idx) => renderCard(card, idx))}
                    {[...col1Cards, ...col2Cards].map((card, idx) => renderCard(card, `dup-mob-${idx}`))}
                  </div>
                </div>
              </div>

              {/* Column 2 - Scrolls Down (Desktop Only) */}
              <div className="h-full relative overflow-hidden hidden sm:block">
                <div className="animate-scroll-down flex flex-col absolute top-0 left-0 right-0">
                  {col2Cards.map((card, idx) => renderCard(card, idx))}
                  {col2Cards.map((card, idx) => renderCard(card, `dup-${idx}`))}
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Testimonials;
