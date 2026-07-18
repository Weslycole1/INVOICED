import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const navLinks = [
    { name: 'Why Us?', href: '#features' },
    { name: 'How It Works', href: '#howitworks' },
    { name: 'Reviews', href: '#testimonials' },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-[#0A0F1E] text-white border-b border-[#1F2937]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <a href="#" className="flex items-center gap-2 text-xl font-bold">
              <span className="text-2xl">🧾</span>
              <span>Invoiced</span>
            </a>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex flex-1 justify-center items-center space-x-8">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-gray-300 hover:text-white transition-colors duration-200 text-sm font-medium"
              >
                {link.name}
              </a>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="hidden md:flex flex-shrink-0 items-center gap-3">
            <button
              onClick={() => navigate('/login')}
              className="text-gray-300 hover:text-white text-sm font-medium transition-colors duration-200"
            >
              Sign In
            </button>
            <button 
              onClick={() => navigate('/invoice')}
              className="bg-[#3B82F6] hover:bg-[#2563EB] text-white px-6 py-2 rounded-full font-medium transition-colors duration-200"
            >
              Create Invoice Free
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center">
            <button
              onClick={toggleMenu}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-[#1F2937] focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white transition-colors duration-200"
              aria-expanded={isOpen}
            >
              <span className="sr-only">Open main menu</span>
              {!isOpen ? (
                <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              ) : (
                <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`${isOpen ? 'block' : 'hidden'} md:hidden bg-[#0A0F1E] border-t border-[#1F2937]`}>
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-gray-300 hover:text-white hover:bg-[#1F2937] transition-colors duration-200"
            >
              {link.name}
            </a>
          ))}
          <div className="px-3 py-3">
            <button 
              onClick={() => { setIsOpen(false); navigate('/invoice'); }}
              className="w-full bg-[#3B82F6] hover:bg-[#2563EB] text-white px-6 py-2 rounded-full font-medium transition-colors duration-200"
            >
              Create Invoice Free
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
