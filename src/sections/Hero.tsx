import { useState, useEffect, useRef } from 'react';
import { ChevronDown, Heart, HandCoins, Sparkles } from 'lucide-react';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';

const Hero = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const [content, setContent] = useState({
    heroTitle: 'LAZISNU Ranting Blega',
    heroSubtitle: 'Menjemput Keberkahan, Menyalurkan Kebaikan',
    heroImage: '',
    siteTitle: 'LAZISNU',
    siteDescription: 'Ranting Blega'
  });

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const docRef = doc(db, 'site', 'content');
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setContent(docSnap.data() as any);
        } else {
          // Fallback to localStorage if document doesn't exist
          const saved = localStorage.getItem('lazisnu_content');
          if (saved) {
            setContent(JSON.parse(saved));
          }
        }
      } catch (error) {
        console.error("Error fetching hero content:", error);
        // Fallback to localStorage on any error (like offline)
        const saved = localStorage.getItem('lazisnu_content');
        if (saved) {
          setContent(JSON.parse(saved));
        }
      }
    };
    
    fetchContent();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (heroRef.current) {
        const scrolled = window.scrollY;
        heroRef.current.style.transform = `translateY(${scrolled * 0.5}px)`;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="beranda" className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div 
        ref={heroRef}
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `url(${content.heroImage || '/hero-bg.jpg'})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-[#146c3b]/80 via-[#146c3b]/70 to-[#0d4a28]/90" />
      </div>

      {/* Islamic Pattern Overlay */}
      <div className="absolute inset-0 islamic-pattern opacity-30 z-[1]" />

      {/* Decorative Elements */}
      <div className="absolute top-20 left-10 w-32 h-32 border-2 border-[#eab308]/30 rounded-full animate-pulse-slow z-[2]" />
      <div className="absolute bottom-40 right-20 w-24 h-24 border-2 border-[#eab308]/20 rounded-full animate-pulse-slow z-[2]" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/3 right-1/4 w-16 h-16 border border-[#eab308]/25 rotate-45 animate-float z-[2]" />

      {/* Content */}
      <div className="relative z-10 container-nu text-center px-4">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-8 animate-fade-in-up">
          <Sparkles className="w-4 h-4 text-[#eab308]" />
          <span className="text-white/90 text-sm font-medium">Lembaga Amil Zakat Infaq Shadaqah</span>
        </div>

        {/* Main Title */}
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold text-white mb-6 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <span className="block text-[#eab308] text-shadow-gold">{content.heroTitle.split(' ')[0]}</span>
          <span className="block text-3xl md:text-4xl lg:text-5xl mt-2 font-normal">{content.heroTitle.split(' ').slice(1).join(' ')}</span>
        </h1>

        {/* Subtitle */}
        <p className="text-xl md:text-2xl text-white/90 max-w-2xl mx-auto mb-4 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
          {content.heroSubtitle}
        </p>
        
        <p className="text-lg text-white/70 max-w-xl mx-auto mb-12 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
          Kecamatan Blega, Kabupaten Bangkalan
        </p>

        {/* Program Icons */}
        <div className="flex flex-wrap justify-center gap-6 md:gap-10 mb-12 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
          <div className="flex flex-col items-center gap-2 group cursor-pointer" onClick={() => scrollToSection('program')}>
            <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center group-hover:bg-[#eab308]/20 transition-all duration-300">
              <HandCoins className="w-8 h-8 text-[#eab308]" />
            </div>
            <span className="text-white/80 text-sm font-medium">LazKoin</span>
          </div>
          
          <div className="flex flex-col items-center gap-2 group cursor-pointer" onClick={() => scrollToSection('program')}>
            <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center group-hover:bg-[#eab308]/20 transition-all duration-300">
              <Heart className="w-8 h-8 text-[#eab308]" />
            </div>
            <span className="text-white/80 text-sm font-medium">Lazisnu Care</span>
          </div>
          
          <div className="flex flex-col items-center gap-2 group cursor-pointer" onClick={() => scrollToSection('program')}>
            <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center group-hover:bg-[#eab308]/20 transition-all duration-300">
              <Sparkles className="w-8 h-8 text-[#eab308]" />
            </div>
            <span className="text-white/80 text-sm font-medium">Bantuan Kaget</span>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-wrap justify-center gap-4 animate-fade-in-up" style={{ animationDelay: '0.8s' }}>
          <button 
            onClick={() => scrollToSection('program')}
            className="btn-secondary-nu flex items-center gap-2"
          >
            <Heart className="w-5 h-5" />
            Lihat Program
          </button>
          <button 
            onClick={() => scrollToSection('donasi')}
            className="px-6 py-3 rounded-lg font-medium border-2 border-white/30 text-white hover:bg-white/10 transition-all duration-300 flex items-center gap-2"
          >
            Donasi Sekarang
          </button>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 animate-bounce">
        <button 
          onClick={() => scrollToSection('tentang')}
          className="flex flex-col items-center gap-2 text-white/60 hover:text-white transition-colors"
        >
          <span className="text-sm">Scroll</span>
          <ChevronDown className="w-6 h-6" />
        </button>
      </div>
    </section>
  );
};

export default Hero;
