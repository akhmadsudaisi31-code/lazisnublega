import { useState, useEffect } from 'react';
import { Menu, X, Truck } from 'lucide-react';

const Navigation = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Beranda', href: '#beranda' },
    { name: 'Tentang', href: '#tentang' },
    { name: 'Program', href: '#program' },
    { name: 'Jemput LazKoin', href: '#jemput-lazkoin', highlight: true },
    { name: 'Struktur', href: '#struktur' },
    { name: 'Galeri', href: '#galeri' },
    { name: 'Donasi', href: '#donasi', highlight: true },
    { name: 'Kontak', href: '#kontak' }
  ];

  const scrollToSection = (href: string) => {
    const id = href.replace('#', '');
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMobileMenuOpen(false);
  };

  // Hidden admin access (triple click on logo)
  const [logoClicks, setLogoClicks] = useState(0);
  useEffect(() => {
    if (logoClicks >= 3) {
      const confirmAdmin = confirm('Akses Admin Panel?');
      if (confirmAdmin) {
        window.location.href = '/admin-panel-lazisnu-blega';
      }
      setLogoClicks(0);
    }
    const timer = setTimeout(() => setLogoClicks(0), 1000);
    return () => clearTimeout(timer);
  }, [logoClicks]);

  return (
    <>
      <nav 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled 
            ? 'bg-white/95 backdrop-blur-md shadow-lg py-3' 
            : 'bg-transparent py-5'
        }`}
      >
        <div className="container-nu">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <button 
              onClick={() => {
                setLogoClicks(prev => prev + 1);
                scrollToSection('#beranda');
              }}
              className="flex items-center gap-3 group"
            >
              <div className="w-14 h-14 transition-all duration-300">
                <img 
                  src="/logo.png?v=3" 
                  alt="LAZISNU Blega" 
                  className="w-full h-full object-contain"
                />
              </div>
              <div className={`hidden sm:block transition-colors ${isScrolled ? 'text-[#146c3b]' : 'text-white'}`}>
                <span className="font-bold text-lg leading-tight block">LAZISNU</span>
                <span className="text-xs opacity-80">Ranting Blega</span>
              </div>
            </button>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <button
                  key={link.name}
                  onClick={() => scrollToSection(link.href)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                    link.highlight
                      ? isScrolled
                        ? 'bg-[#146c3b] text-white hover:bg-[#0d4a28]'
                        : 'bg-white/20 backdrop-blur-sm text-white border border-white/30 hover:bg-white/30'
                      : isScrolled
                        ? 'text-gray-700 hover:text-[#146c3b] hover:bg-[#146c3b]/10'
                        : 'text-white/90 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {link.highlight && <Truck className="w-3 h-3 inline mr-1" />}
                  {link.name}
                </button>
              ))}
            </div>

            <div className="hidden lg:block">
              <button 
                onClick={() => scrollToSection('#donasi')}
                className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                  isScrolled
                    ? 'bg-gradient-to-r from-[#146c3b] to-[#0d4a28] text-white hover:shadow-lg'
                    : 'bg-white/20 backdrop-blur-sm text-white border border-white/30 hover:bg-white/30'
                }`}
              >
                Donasi Sekarang
              </button>
            </div>

            {/* Mobile Menu Button */}
            {/* Mobile Menu Button (Visible on small screens) */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`lg:hidden w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
                isScrolled
                  ? 'text-[#146c3b] hover:bg-[#146c3b]/10'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div 
        className={`fixed inset-0 z-40 lg:hidden transition-all duration-500 ${
          isMobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
        }`}
      >
        {/* Backdrop */}
        <div 
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
        
        {/* Menu Panel */}
        <div 
          className={`absolute top-0 right-0 w-screen max-w-[280px] h-full bg-white shadow-2xl transition-transform duration-500 ${
            isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="p-6">
            {/* Mobile Logo */}
            <div className="flex items-center gap-3 mb-8 pb-6 border-b border-gray-100">
              <div className="w-20 h-20">
                <img 
                  src="/logo.png?v=3" 
                  alt="LAZISNU Blega" 
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <span className="font-bold text-[#146c3b] text-lg leading-tight block">LAZISNU</span>
                <span className="text-gray-500 text-xs">Ranting Blega</span>
              </div>
            </div>

            {/* Mobile Nav Links */}
            <div className="space-y-2">
              {navLinks.map((link) => (
                <button
                  key={link.name}
                  onClick={() => scrollToSection(link.href)}
                  className={`w-full text-left px-4 py-3 rounded-lg transition-all duration-300 font-medium ${
                    link.highlight
                      ? 'bg-[#146c3b] text-white'
                      : 'text-gray-700 hover:text-[#146c3b] hover:bg-[#146c3b]/10'
                  }`}
                >
                  {link.highlight && <Truck className="w-4 h-4 inline mr-2" />}
                  {link.name}
                </button>
              ))}
            </div>

            {/* Mobile CTA */}
            <div className="mt-8 pt-6 border-t border-gray-100">
              <button 
                onClick={() => scrollToSection('#donasi')}
                className="w-full py-3 rounded-lg bg-gradient-to-r from-[#146c3b] to-[#0d4a28] text-white font-medium hover:shadow-lg transition-all duration-300"
              >
                Donasi Sekarang
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navigation;
