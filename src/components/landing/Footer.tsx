import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-[#060B18] border-t border-[#1F2937] pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          
          {/* Column 1 - Logo & Tagline */}
          <div className="flex flex-col">
            <a href="#" className="flex items-center gap-2 text-xl font-bold text-white mb-4">
              <span className="text-2xl">🧾</span>
              <span>Invoiced</span>
            </a>
            <p className="text-[#9CA3AF] text-sm mb-6 leading-relaxed max-w-xs">
              The simplest invoice tool for Nigerian freelancers.
            </p>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full border border-[#1F2937] flex items-center justify-center text-[#9CA3AF] text-xs font-bold hover:border-[#3B82F6] hover:text-[#3B82F6] transition-colors cursor-pointer">
                X
              </div>
              <div className="w-8 h-8 rounded-full border border-[#1F2937] flex items-center justify-center text-[#9CA3AF] text-xs font-bold hover:border-[#3B82F6] hover:text-[#3B82F6] transition-colors cursor-pointer">
                In
              </div>
              <div className="w-8 h-8 rounded-full border border-[#1F2937] flex items-center justify-center text-[#9CA3AF] text-xs font-bold hover:border-[#3B82F6] hover:text-[#3B82F6] transition-colors cursor-pointer">
                Ig
              </div>
            </div>
          </div>

          {/* Column 2 - Product */}
          <div>
            <h4 className="text-white font-semibold mb-5">Product</h4>
            <ul className="flex flex-col space-y-3 text-sm">
              <li><a href="#features" className="text-[#9CA3AF] hover:text-white transition-colors">Why Us</a></li>
              <li><a href="#howitworks" className="text-[#9CA3AF] hover:text-white transition-colors">How It Works</a></li>
              <li><a href="#testimonials" className="text-[#9CA3AF] hover:text-white transition-colors">Reviews</a></li>
              <li><a href="#faq" className="text-[#9CA3AF] hover:text-white transition-colors">FAQ</a></li>
            </ul>
          </div>

          {/* Column 3 - Resources */}
          <div>
            <h4 className="text-white font-semibold mb-5">Resources</h4>
            <ul className="flex flex-col space-y-3 text-sm">
              <li><a href="#" className="text-[#9CA3AF] hover:text-white transition-colors">Create Invoice</a></li>
              <li><a href="#" className="text-[#9CA3AF] hover:text-white transition-colors">Download PDF</a></li>
              <li><a href="#" className="text-[#9CA3AF] hover:text-white transition-colors">NGN & USD Guide</a></li>
              <li><a href="#" className="text-[#9CA3AF] hover:text-white transition-colors">Privacy Policy</a></li>
            </ul>
          </div>

          {/* Column 4 - Connect */}
          <div>
            <h4 className="text-white font-semibold mb-5">Connect</h4>
            <p className="text-[#9CA3AF] text-sm mb-6 leading-relaxed">
              Built for Nigerian freelancers who deserve better tools.
            </p>
            <div className="inline-flex items-center justify-center border border-[#1F2937] rounded-full px-4 py-1.5 text-[#9CA3AF] text-xs">
              🇳🇬 Made in Nigeria
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between pt-8 border-t border-[#1F2937] text-xs sm:text-sm text-[#6B7280] space-y-4 sm:space-y-0 text-center sm:text-left">
          <p>© 2025 Invoiced. All rights reserved.</p>
          <p>Made with ❤️ for Nigerian freelancers</p>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
