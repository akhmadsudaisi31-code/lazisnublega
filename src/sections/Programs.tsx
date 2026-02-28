import { useEffect, useRef, useState } from 'react';
import { Coins, Heart, Gift, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { db } from '../firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';

const Programs = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const [programs, setPrograms] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        const q = query(collection(db, 'programs'), orderBy('order', 'asc'));
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as any[];

        if (data.length > 0) {
          const programsWithIcons = data.map((p: any) => ({
            ...p,
            icon: p.type === 'lazkoin' ? Coins : p.type === 'care' ? Heart : Gift
          }));
          setPrograms(programsWithIcons);
        } else {
          // Fallback to local
          const saved = localStorage.getItem('lazisnu_programs');
          if (saved) {
            const parsed = JSON.parse(saved);
            setPrograms(parsed.map((p: any) => ({
              ...p,
              icon: p.type === 'lazkoin' ? Coins : p.type === 'care' ? Heart : Gift
            })));
          }
        }
      } catch (error) {
        console.error("Error fetching programs:", error);
        const saved = localStorage.getItem('lazisnu_programs');
        if (saved) {
          const parsed = JSON.parse(saved);
          setPrograms(parsed.map((p: any) => ({
            ...p,
            icon: p.type === 'lazkoin' ? Coins : p.type === 'care' ? Heart : Gift
          })));
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchPrograms();
  }, []);

  const getEmbedUrl = (url?: string) => {
    if (!url) return null;
    
    // YouTube
    const ytMatch = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
    if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&mute=1&loop=1&playlist=${ytMatch[1]}`;
    
    // TikTok
    const ttMatch = url.match(/(?:tiktok\.com\/.*video\/|vt\.tiktok\.com\/|vm\.tiktok\.com\/|t\.tiktok\.com\/)([\w\d]+)/);
    if (ttMatch) {
      const videoId = ttMatch[1];
      if (/^\d+$/.test(videoId)) {
        return `https://www.tiktok.com/embed/v2/${videoId}`;
      }
      return url; 
    }
    
    // Instagram
    const igMatch = url.match(/instagram\.com\/(?:p|reels|reel)\/([^\/?#&]+)/);
    if (igMatch) return `https://www.instagram.com/p/${igMatch[1]}/embed`;
    
    // Facebook
    if (url.includes('facebook.com')) {
      return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=0`;
    }

    return url;
  };

  return (
    <section id="program" ref={sectionRef} className="section-padding bg-white relative overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#146c3b]/5 rounded-full blur-3xl" />

      <div className="container-nu relative z-10">
        {/* Section Header */}
        <div className={`text-center mb-16 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#146c3b]/10 mb-4">
            <Heart className="w-4 h-4 text-[#146c3b]" />
            <span className="text-[#146c3b] text-sm font-medium">Program Unggulan</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-[#146c3b] mb-4">
            Program Kami
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Tiga program unggulan LAZISNU Ranting Blega yang berkomitmen untuk menjemput keberkahan dan menyalurkan kebaikan kepada masyarakat.
          </p>
          <div className="w-24 h-1 bg-gradient-to-r from-[#146c3b] to-[#eab308] mx-auto rounded-full mt-4" />
        </div>

        {/* Programs */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-[#146c3b] animate-spin mb-4" />
            <p className="text-gray-500">Memuat program...</p>
          </div>
        ) : (
          <div className="space-y-20">
            {programs.map((program: any, index: number) => (
              <div 
                key={program.id}
                className={`transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}
                style={{ transitionDelay: `${(index + 1) * 200}ms` }}
              >
              <div className={`grid lg:grid-cols-2 gap-8 lg:gap-12 items-center ${index % 2 === 1 ? 'lg:flex-row-reverse' : ''}`}>
                {/* Image or Video */}
                <div className={`relative ${index % 2 === 1 ? 'lg:order-2' : ''}`}>
                  <div className="relative rounded-2xl overflow-hidden shadow-2xl aspect-video md:aspect-auto md:h-[400px]">
                    {program.videoUrl ? (
                      <iframe
                        src={getEmbedUrl(program.videoUrl) || ''}
                        className="w-full h-full border-none"
                        allow="autoplay; encrypted-media; accelerometer; gyroscope; devicemotion"
                        allowFullScreen
                      />
                    ) : (
                      <img 
                        src={program.image} 
                        alt={program.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div className={`absolute inset-0 bg-gradient-to-t ${program.color} opacity-20 pointer-events-none`} />
                  </div>
                  {/* Floating Badge */}
                  <div className={`absolute -bottom-4 ${index % 2 === 1 ? '-right-4' : '-left-4'} px-6 py-3 rounded-xl bg-gradient-to-r ${program.color} text-white shadow-lg z-10`}>
                    <div className="flex items-center gap-2">
                      <program.icon className="w-5 h-5" />
                      <span className="font-semibold">{program.subtitle}</span>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className={index % 2 === 1 ? 'lg:order-1' : ''}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${program.color} flex items-center justify-center flex-shrink-0`}>
                      <program.icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-3xl md:text-4xl font-bold text-[#146c3b]">{program.title}</h3>
                  </div>
                  
                  <p className="text-gray-700 text-lg mb-6 leading-relaxed">
                    {program.description}
                  </p>

                  {/* Features */}
                  <div className="mb-6">
                    <h4 className="font-semibold text-[#146c3b] mb-3 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5" />
                      Fitur Utama
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {(program.features || []).map((feature: string, i: number) => (
                        <span 
                          key={i}
                          className="px-3 py-1 rounded-full bg-[#146c3b]/10 text-[#146c3b] text-sm font-medium"
                        >
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Modular Content Sections */}
                  {program.contentBlocks && Array.isArray(program.contentBlocks) && program.contentBlocks.map((block: any) => (
                    <div key={block.id} className="mb-6">
                      <h4 className="font-semibold text-[#146c3b] mb-3 flex items-center gap-2">
                        {block.type === 'list' && <CheckCircle2 className="w-5 h-5" />}
                        {block.title}
                      </h4>

                      {block.type === 'list' && (
                        <ul className="space-y-2">
                          {(block.content || []).map((item: string, i: number) => (
                            <li key={i} className="flex items-start gap-2 text-gray-700">
                              <ArrowRight className="w-4 h-4 text-[#eab308] mt-1 flex-shrink-0" />
                              <span className="text-sm">{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {block.type === 'grid' && (
                        <div className="grid sm:grid-cols-2 gap-3">
                          {(block.content || []).map((item: any, i: number) => (
                            <div key={i} className="p-3 rounded-lg bg-[#f8faf8] border border-[#146c3b]/10">
                              <div className="font-semibold text-[#146c3b] text-sm">{item.name}</div>
                              <div className="text-gray-600 text-xs mt-1">{item.desc}</div>
                            </div>
                          ))}
                        </div>
                      )}

                      {block.type === 'featured' && (
                        <div className="p-4 rounded-xl bg-gradient-to-r from-[#146c3b]/5 to-[#eab308]/5 border border-[#146c3b]/10">
                          <div className="text-sm text-gray-700 space-y-1">
                            <p><span className="font-medium">Event:</span> {block.content.event}</p>
                            <p><span className="font-medium">Penerima:</span> {block.content.recipients}</p>
                          </div>
                          {block.content.quote && (
                            <blockquote className="mt-3 text-sm italic text-gray-600 border-l-2 border-[#eab308] pl-3">
                              {block.content.quote}
                            </blockquote>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Programs;
