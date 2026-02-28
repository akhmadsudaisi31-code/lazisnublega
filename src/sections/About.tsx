import { useState, useEffect, useRef } from 'react';
import { Target, Users, Heart, TrendingUp } from 'lucide-react';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';

// Import Sparkles locally as it was missed in exports sometimes
const Sparkles = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width="24" 
    height="24" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
    <path d="M5 3v4"/><path d="M3 5h4"/><path d="M21 17v4"/><path d="M19 19h4"/>
  </svg>
);

const About = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [content, setContent] = useState({
    aboutTitle: 'Membangun Kemandirian Umat Melalui ZIS',
    aboutText: 'LAZISNU (Lembaga Amil Zakat, Infaq, dan Shadaqah Nahdlatul Ulama) Ranting Blega adalah lembaga filantropi yang berada di bawah naungan NU Ranting Blega, Kecamatan Blega, Kabupaten Bangkalan, Jawa Timur.',
    visi: 'Menjadi lembaga amil zakat yang amanah, profesional, dan terpercaya dalam mewujudkan masyarakat yang mandiri dan sejahtera.',
    misi: 'Mengoptimalkan pengumpulan dan penyaluran zakat, infaq, dan shadaqah secara tepat sasaran dan transparan.'
  });

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const docRef = doc(db, 'site', 'content');
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setContent(prev => ({ ...prev, ...docSnap.data() }));
        } else {
          const saved = localStorage.getItem('lazisnu_content');
          if (saved) {
            setContent(JSON.parse(saved));
          }
        }
      } catch (error) {
        console.error("Error fetching about content:", error);
        const saved = localStorage.getItem('lazisnu_content');
        if (saved) {
          setContent(JSON.parse(saved));
        }
      }
    };
    
    fetchContent();
  }, []);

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

  const stats = [
    { label: 'Total Donasi', value: (content as any).galleryStatsTotal || 'Rp 500jt+', icon: Target, color: 'bg-[#146c3b]' },
    { label: 'Mustahiq Terbantu', value: (content as any).galleryStatsMustahiq || '500+', icon: Users, color: 'bg-[#eab308]' },
    { label: 'Kegiatan Tahun Ini', value: (content as any).galleryStatsKegiatan || '24', icon: Heart, color: 'bg-[#146c3b]' },
    { label: 'Desa Terjangkau', value: (content as any).galleryStatsDesa || '12', icon: TrendingUp, color: 'bg-[#eab308]' }
  ];

  return (
    <section id="tentang" ref={sectionRef} className="section-padding bg-white relative overflow-hidden">
      <div className="container-nu relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content - Text */}
          <div className={`transition-all duration-700 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8'}`}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#146c3b]/10 mb-6 font-medium text-[#146c3b] text-sm">
              <Sparkles className="w-4 h-4" />
              Tentang Kami
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-[#146c3b] mb-6">
              {content.aboutTitle || 'Membangun Kemandirian Umat Melalui ZIS'}
            </h2>
            <p className="text-gray-700 text-lg mb-8 leading-relaxed">
              {content.aboutText}
            </p>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="p-6 rounded-xl bg-[#146c3b]/5 border border-[#146c3b]/10">
                <h3 className="text-xl font-bold text-[#146c3b] mb-3 flex items-center gap-2">
                  <Target className="w-5 h-5 text-[#eab308]" />
                  Visi
                </h3>
                <p className="text-gray-600 text-sm">
                  {content.visi}
                </p>
              </div>
              <div className="p-6 rounded-xl bg-gradient-to-br from-[#eab308] to-[#ca8a04] text-[#146c3b]">
                <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Misi
                </h3>
                <p className="text-[#146c3b]/90 text-sm">
                  {content.misi}
                </p>
              </div>
            </div>
          </div>

          {/* Right Content - Stats */}
          <div className={`grid grid-cols-2 gap-4 transition-all duration-700 delay-400 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'}`}>
            {stats.map((stat, index) => (
              <div 
                key={index}
                className="p-6 rounded-2xl bg-white shadow-lg border border-[#146c3b]/10 card-hover"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center mb-4`}>
                  <stat.icon className={`w-6 h-6 ${stat.color === 'bg-[#eab308]' ? 'text-[#146c3b]' : 'text-white'}`} />
                </div>
                <div className="text-3xl md:text-4xl font-bold text-[#146c3b] mb-1">{stat.value}</div>
                <div className="text-gray-600 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
