import { useEffect, useRef, useState } from 'react';
import { Camera, Calendar, MapPin, Users, Heart, HandCoins, Sparkles, X, ZoomIn, ChevronLeft, ChevronRight, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { db, auth } from '../firebase';
import { collection, getDocs, doc, getDoc, query, updateDoc, increment, setDoc, deleteDoc } from 'firebase/firestore';
import { signInAnonymously, onAuthStateChanged, type User } from 'firebase/auth';

interface Kegiatan {
  id: string;
  title: string;
  date: string;
  location: string;
  description: string;
  image: string;
  category: string;
  order?: number;
}

interface GalleryItem {
  id: string;
  title: string;
  image: string;
  category: string;
  date: string;
  type: 'image' | 'video';
  videoUrl?: string;
  order?: number;
  likes?: number;
}

const Gallery = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [kegiatan, setKegiatan] = useState<Kegiatan[]>([]);
  const [galeri, setGaleri] = useState<GalleryItem[]>([]);
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryItem | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [content, setContent] = useState({
    title: 'Momen Kebaikan Bersama',
    subtitle: 'Setiap momen adalah kesempatan untuk berbagi kebahagiaan dan keberkahan dengan sesama.',
    statsTotal: 'Rp 500jt+',
    statsMustahiq: '500+',
    statsKegiatan: '-',
    statsDesa: '12'
  });
  const [showAllGallery, setShowAllGallery] = useState(false);
  const [showAllActivities, setShowAllActivities] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [likedPhotos, setLikedPhotos] = useState<string[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    
    // Auth Listener
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser(user);
        // Load likes from Firestore user subcollection
        loadUserLikes(user.uid);
      } else {
        // Sign in anonymously if no user is present
        signInAnonymously(auth).catch(error => {
          console.error("Anonymous auth failed:", error);
          // Fallback to local storage
          loadLocalLikes();
        });
      }
    });

    return () => {
      window.removeEventListener('resize', handleResize);
      unsubscribeAuth();
    };
  }, []);

  const loadLocalLikes = () => {
    const savedLikes = localStorage.getItem('lazisnu_liked_photos');
    if (savedLikes) {
      setLikedPhotos(JSON.parse(savedLikes));
    }
  };

  const loadUserLikes = async (uid: string) => {
    // In a full implementation, you'd fetch the user's liked docs from a subcollection or root collection
    // such as userLikes/{uid}/likes/{photoId}. 
    // To keep it simple and not drastically change the DB structure initially, we'll still use Local Storage 
    // but tie it more robustly or you could also write to a `galeri/{id}/likes_users/{uid}` collection to verify.
    // For this exact fix, we will keep local storage in sync as the primary FAST cache, but also write explicitly to Firebase Auth ID
    // We pass uid to silence TS, but rely on localLikes for immediate fast UI response.
    console.log("Loading likes for user:", uid);
    loadLocalLikes();
  };

  const handleLike = async (photo: GalleryItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const isLiked = likedPhotos.includes(photo.id);
    
    // Optimistic Update
    if (isLiked) {
      setLikedPhotos(prev => {
        const next = prev.filter(id => id !== photo.id);
        localStorage.setItem('lazisnu_liked_photos', JSON.stringify(next));
        return next;
      });
      setGaleri(prev => prev.map(g => g.id === photo.id ? { ...g, likes: Math.max(0, (g.likes || 1) - 1) } : g));
      if (selectedPhoto?.id === photo.id) {
        setSelectedPhoto(prev => prev ? { ...prev, likes: Math.max(0, (prev.likes || 1) - 1) } : null);
      }
    } else {
      setLikedPhotos(prev => {
        const next = [...prev, photo.id];
        localStorage.setItem('lazisnu_liked_photos', JSON.stringify(next));
        return next;
      });
      setGaleri(prev => prev.map(g => g.id === photo.id ? { ...g, likes: (g.likes || 0) + 1 } : g));
      if (selectedPhoto?.id === photo.id) {
        setSelectedPhoto(prev => prev ? { ...prev, likes: (prev.likes || 0) + 1 } : null);
      }
    }

    // Backend update
    try {
      if (currentUser && !isLiked) {
        // Log the like
        await setDoc(doc(db, 'galeri', photo.id, 'likes_users', currentUser.uid), {
          timestamp: new Date()
        });
      } else if (currentUser && isLiked) {
        // Remove the like
        await deleteDoc(doc(db, 'galeri', photo.id, 'likes_users', currentUser.uid));
      }

      await updateDoc(doc(db, 'galeri', photo.id), {
        likes: increment(isLiked ? -1 : 1)
      });
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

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

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // 1. Fetch Kegiatan
        const kegiatanQuery = query(collection(db, 'kegiatan'));
        const kegiatanSnap = await getDocs(kegiatanQuery);
        let kegiatanData = kegiatanSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Kegiatan[];
        
        // Sort: order (asc), then date (desc)
        kegiatanData.sort((a, b) => {
          if (a.order && b.order) return a.order - b.order;
          if (a.order) return -1;
          if (b.order) return 1;
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        });

        setKegiatan(kegiatanData.length > 0 ? kegiatanData : []);

        // 2. Fetch Gallery
        const galleryQuery = query(collection(db, 'galeri'));
        const gallerySnap = await getDocs(galleryQuery);
        let galleryData = gallerySnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as GalleryItem[];

        // Sort: order (asc), then date (desc)
        galleryData.sort((a, b) => {
          if (a.order && b.order) return a.order - b.order;
          if (a.order) return -1;
          if (b.order) return 1;
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        });

        setGaleri(galleryData);

        // 3. Fetch Content
        const contentSnap = await getDoc(doc(db, 'site', 'content'));
        if (contentSnap.exists()) {
          const parsed = contentSnap.data();
          setContent({
            title: parsed.galleryFeaturedTitle || content.title,
            subtitle: parsed.galleryFeaturedSubtitle || content.subtitle,
            statsTotal: parsed.galleryStatsTotal || content.statsTotal,
            statsMustahiq: parsed.galleryStatsMustahiq || content.statsMustahiq,
            statsKegiatan: parsed.galleryStatsKegiatan || kegiatanData.length.toString(),
            statsDesa: parsed.galleryStatsDesa || content.statsDesa
          });
        }
      } catch (error) {
        console.error("Error fetching gallery data:", error);
        // Minimal fallback to localStorage for offline dev if needed
        const savedK = localStorage.getItem('lazisnu_kegiatan');
        if (savedK) setKegiatan(JSON.parse(savedK));
        const savedG = localStorage.getItem('lazisnu_galeri');
        if (savedG) setGaleri(JSON.parse(savedG));
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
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
      // For short links like vt.tiktok.com/xyz/, we might need to handle redirection or just provide the full link
      // But for embed, ID is usually numeric. If it's alphanumeric, it's likely a short code.
      // Redirecting client-side for TikTok embed is tricky, so we'll stick to numeric IDs for now or use the URL directly.
      return url; 
    }
    
    // Instagram
    const igMatch = url.match(/instagram\.com\/(?:p|reels|reel)\/([^\/?#&]+)/);
    if (igMatch) return `https://www.instagram.com/p/${igMatch[1]}/embed`;
    
    // Facebook
    if (url.match(/facebook\.com.*\/videos\//) || url.match(/fb\.watch/)) {
      return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=0`;
    }

    // Direct Image URLs (Fallback for ext formats)
    if (url.match(/\.(jpeg|jpg|gif|png|webp)$/i)) {
      return url; 
    }

    return url;
  };

  // Carousel Pool: Combine kegiatan and galeri images
  const carouselImages = [
    ...(kegiatan.length > 0 ? kegiatan.map(k => ({ image: k.image, title: k.title, subtitle: k.description, type: 'image', videoUrl: '' })) : [{ image: "/galeri.jpg", title: content.title, subtitle: content.subtitle, type: 'image', videoUrl: '' }]),
    ...galeri.map(g => ({ image: g.image, title: g.title, subtitle: "Galeri Foto/Video LAZISNU", type: g.type || 'image', videoUrl: g.videoUrl }))
  ];

  // Auto-play carousel
  useEffect(() => {
    if (carouselImages.length <= 1) return;
    
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselImages.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [carouselImages.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % carouselImages.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + carouselImages.length) % carouselImages.length);
  };

  // Take up to 6 activities
  const activities = kegiatan
    .slice(0, 6)
    .map(k => ({
      title: k.title,
      date: (() => {
        try {
          const d = k.date;
          let date: Date;
          if (d && typeof d === 'object' && (d as any).toDate) {
            date = (d as any).toDate();
          } else {
            date = new Date(d);
          }
          return isNaN(date.getTime()) ? '-' : date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
        } catch (e) {
          return '-';
        }
      })(),
      location: k.location,
      description: k.description,
      icon: k.category === 'bantuan' ? Sparkles : k.category === 'lazkoin' ? HandCoins : Heart,
      color: k.category === 'bantuan' ? 'from-[#eab308] to-[#ca8a04]' : 'from-[#146c3b] to-[#0d4a28]'
    }));

  const stats = [
    { label: 'Total Donasi Terkumpul', value: content.statsTotal, icon: HandCoins },
    { label: 'Mustahiq Terbantu', value: content.statsMustahiq, icon: Users },
    { label: 'Kegiatan Tahun Ini', value: content.statsKegiatan, icon: Calendar },
    { label: 'Desa Terjangkau', value: content.statsDesa, icon: MapPin }
  ];

  return (
    <section id="galeri" ref={sectionRef} className="section-padding bg-white relative overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#146c3b]/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#eab308]/5 rounded-full blur-3xl" />
      </div>

      <div className="container-nu relative z-10">
        {isLoading ? (
          <div className="min-h-[400px] flex items-center justify-center">
            <Loader2 className="w-10 h-10 text-[#146c3b] animate-spin" />
          </div>
        ) : (
          <>
            {/* Section Header */}
        <div className={`text-center mb-16 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#146c3b]/10 mb-4">
            <Camera className="w-4 h-4 text-[#146c3b]" />
            <span className="text-[#146c3b] text-sm font-medium">Galeri & Kegiatan</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-[#146c3b] mb-4">
            Dokumentasi Kegiatan
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Berbagai kegiatan dan program yang telah dilaksanakan oleh LAZISNU Ranting Blega untuk masyarakat.
          </p>
          <div className="w-24 h-1 bg-gradient-to-r from-[#146c3b] to-[#eab308] mx-auto rounded-full mt-4" />
        </div>

        {/* Gallery Carousel */}
        <div className={`mb-16 transition-all duration-700 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}>
          <div className="relative rounded-2xl overflow-hidden shadow-2xl group/carousel aspect-[16/9] md:aspect-auto md:h-[500px]">
            {carouselImages.map((slide, index) => (
              <div 
                key={index}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                  index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'
                }`}
              >
                {slide.type === 'video' ? (
                  slide.videoUrl ? (
                    <iframe
                      src={getEmbedUrl(slide.videoUrl) || ''}
                      className="w-full h-full border-none"
                      allow="autoplay; encrypted-media; accelerometer; gyroscope; devicemotion"
                      allowFullScreen
                    />
                  ) : (
                    <video 
                      src={slide.image} 
                      className="w-full h-full object-cover" 
                      autoPlay 
                      muted 
                      loop 
                      playsInline 
                    />
                  )
                ) : (
                  <img 
                    src={slide.image} 
                    alt={slide.title}
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#146c3b]/90 via-[#146c3b]/30 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 transform transition-transform duration-700 translate-y-0">
                  <h3 className="text-2xl md:text-4xl font-bold text-white mb-3 drop-shadow-lg">
                    {slide.title}
                  </h3>
                  <p className="text-white/90 max-w-2xl line-clamp-2 md:line-clamp-none text-sm md:text-base">
                    {slide.subtitle}
                  </p>
                </div>
              </div>
            ))}

            {/* Navigation Buttons */}
            {carouselImages.length > 1 && (
              <>
                <button 
                  onClick={prevSlide}
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-white/10 backdrop-blur-md text-white border border-white/20 hover:bg-white/20 transition-all opacity-0 group-hover/carousel:opacity-100"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button 
                  onClick={nextSlide}
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-white/10 backdrop-blur-md text-white border border-white/20 hover:bg-white/20 transition-all opacity-0 group-hover/carousel:opacity-100"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>

                {/* Indicators */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
                  {carouselImages.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentSlide(index)}
                      className={`w-2 h-2 rounded-full transition-all ${
                        index === currentSlide ? 'bg-[#eab308] w-6' : 'bg-white/50 hover:bg-white/80'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Gallery Grid */}
        {galeri.length > 0 && (
          <div className={`mb-16 transition-all duration-700 delay-300 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}>
            <h3 className="text-2xl font-bold text-[#146c3b] text-center mb-8">Galeri Lazisnu</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {(showAllGallery ? galeri : galeri.slice(0, isMobile ? 2 : 8)).map((item) => (
                <div 
                  key={item.id} 
                  onClick={() => setSelectedPhoto(item)}
                  className="group relative aspect-square cursor-pointer animate-fade-in-up"
                >
                  {/* Unique Bold Double Frame */}
                  <div className="absolute inset-0 bg-[#eab308] rounded-xl transform -rotate-2 group-hover:rotate-0 transition-transform duration-300 z-0" />
                  <div className="absolute inset-0 bg-[#146c3b] rounded-xl transform rotate-2 group-hover:rotate-0 transition-transform duration-300 z-0" />
                  
                  <div className="w-full h-full rounded-xl overflow-hidden relative z-10 border-4 border-white shadow-lg">
                    {item.type === 'video' ? (
                      item.videoUrl ? (
                        <div className="w-full h-full bg-black flex items-center justify-center">
                          <iframe
                            src={getEmbedUrl(item.videoUrl) + '&controls=0' || ''}
                            className="w-full h-full pointer-events-none"
                            allow="autoplay; accelerometer; gyroscope; devicemotion"
                          />
                        </div>
                      ) : (
                        <video 
                          src={item.image} 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          muted
                        />
                      )
                    ) : (
                      <img 
                        src={item.image} 
                        alt={item.title} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    )}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300 opacity-0 group-hover:opacity-100 flex flex-col justify-between p-4 z-20">
                      
                      <div className="flex justify-end">
                        <button 
                          onClick={(e) => handleLike(item, e)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full backdrop-blur-md transition-all shadow-lg ${
                            likedPhotos.includes(item.id) 
                              ? 'bg-red-500/90 text-white' 
                              : 'bg-black/40 text-white hover:bg-black/60'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${likedPhotos.includes(item.id) ? 'fill-current' : ''}`} />
                          <span className="text-sm font-medium">{item.likes || 0}</span>
                        </button>
                      </div>

                      <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 text-center">
                        <ZoomIn className="w-8 h-8 text-white mx-auto mb-2" />
                        <p className="text-white font-medium text-sm line-clamp-2">
                          {item.title}
                        </p>
                      </div>

                      <div></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Show More Gallery Button */}
            {galeri.length > (isMobile ? 2 : 8) && (
              <div className="text-center mt-12">
                <button
                  onClick={() => setShowAllGallery(!showAllGallery)}
                  className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-white border-2 border-[#146c3b] text-[#146c3b] font-bold hover:bg-[#146c3b] hover:text-white transition-all duration-300 group shadow-md hover:shadow-lg"
                >
                  {showAllGallery ? (
                    <>
                      Tampilkan Lebih Sedikit
                      <ChevronUp className="w-5 h-5 group-hover:-translate-y-1 transition-transform" />
                    </>
                  ) : (
                    <>
                      Lihat Galeri Selengkapnya
                      <ChevronDown className="w-5 h-5 group-hover:translate-y-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Photo Modal */}
        {selectedPhoto && (() => {
          const isVertical = selectedPhoto.videoUrl?.includes('tiktok.com') || 
                           selectedPhoto.videoUrl?.includes('instagram.com/reel') ||
                           selectedPhoto.videoUrl?.includes('instagram.com/reels');
          
          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setSelectedPhoto(null)}>
              <div 
                className={`bg-white rounded-2xl ${isVertical ? 'max-w-3xl' : 'max-w-5xl'} w-full overflow-hidden shadow-2xl relative animate-scale-in max-h-[90vh] flex flex-col md:flex-row`}
                onClick={e => e.stopPropagation()}
              >
                <button 
                  onClick={() => setSelectedPhoto(null)}
                  className="absolute top-4 right-4 z-20 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors shadow-lg"
                >
                  <X className="w-5 h-5" />
                </button>
                
                {/* Media Container */}
                <div className={`relative bg-black flex items-center justify-center overflow-hidden ${
                  isVertical 
                    ? 'md:w-[45%] aspect-[4/5] md:aspect-auto md:h-[80vh]' 
                    : 'md:w-[55%] lg:w-3/5 aspect-square md:aspect-auto md:h-[80vh]'
                }`}>
                  {selectedPhoto.type === 'video' ? (
                    selectedPhoto.videoUrl ? (
                      selectedPhoto.videoUrl.match(/\.(jpeg|jpg|gif|png|webp)$/i) ? (
                        <img 
                          src={selectedPhoto.videoUrl} 
                          alt={selectedPhoto.title} 
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <iframe
                          src={getEmbedUrl(selectedPhoto.videoUrl) || ''}
                          className="w-full h-full border-none"
                          allow="autoplay; encrypted-media; accelerometer; gyroscope; devicemotion; picture-in-picture"
                          allowFullScreen
                        />
                      )
                    ) : (
                      <video 
                        src={selectedPhoto.image} 
                        className="w-full h-full object-contain"
                        controls
                        autoPlay
                      />
                    )
                  ) : (
                    <img 
                      src={selectedPhoto.image} 
                      alt={selectedPhoto.title} 
                      className="w-full h-full object-contain"
                    />
                  )}
                </div>

                {/* Info Container */}
                <div className="p-8 flex flex-col flex-1 min-w-0 overflow-y-auto bg-white">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#146c3b]/10 w-fit mb-4">
                    <span className="text-[#146c3b] text-xs font-bold uppercase tracking-wider">
                      {selectedPhoto.category}
                    </span>
                  </div>
                  
                  <h3 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4 break-words">
                    {selectedPhoto.title}
                  </h3>
                  
                  <div className="flex items-center gap-2 text-gray-500 mb-6">
                    <Calendar className="w-4 h-4" />
                    <span>
                      {(() => {
                        try {
                          const d = selectedPhoto.date;
                          let date: Date;
                          if (d && typeof d === 'object' && (d as any).toDate) {
                            date = (d as any).toDate();
                          } else {
                            date = new Date(d);
                          }
                          return isNaN(date.getTime()) ? '-' : date.toLocaleDateString('id-ID', { dateStyle: 'long' });
                        } catch (e) {
                          return '-';
                        }
                      })()}
                    </span>
                  </div>

                  <div className="flex-1 overflow-y-auto pr-2">
                    <p className="text-gray-600 leading-relaxed text-sm md:text-base mb-6">
                      Dokumentasi kegiatan LAZISNU Ranting Blega.
                      Semoga menjadi amal jariyah bagi kita semua.
                    </p>
                  </div>
                  
                  {/* Fixed Bottom Section */}
                  <div className="mt-4 pt-4 border-t border-gray-100 flex-shrink-0 bg-white">
                    <div className="flex items-center justify-between gap-4 mb-4">
                      <button 
                        onClick={(e) => handleLike(selectedPhoto, e)}
                        className={`flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-full border-2 transition-all shadow-sm ${
                          likedPhotos.includes(selectedPhoto.id)
                            ? 'border-red-500 bg-red-50 text-red-500'
                            : 'border-gray-200 hover:border-red-500 hover:bg-red-50 hover:text-red-500 text-gray-500'
                        }`}
                      >
                        <Heart className={`w-5 h-5 ${likedPhotos.includes(selectedPhoto.id) ? 'fill-current' : ''}`} />
                        <span className="font-bold">{selectedPhoto.likes || 0} Suka</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#146c3b] flex items-center justify-center text-white font-bold">L</div>
                      <div>
                        <p className="text-sm font-bold text-gray-800">Admin LAZISNU</p>
                        <p className="text-xs text-gray-500">Ranting Blega</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Activities */}
        <div className={`mb-16 transition-all duration-700 delay-400 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}>
          <h3 className="text-2xl font-bold text-[#146c3b] text-center mb-8">Kegiatan Terbaru</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {(showAllActivities ? activities : activities.slice(0, isMobile ? 1 : 6)).map((activity, index) => (
              <div 
                key={index}
                className="group p-6 rounded-2xl bg-[#f8faf8] border border-[#146c3b]/10 hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${activity.color} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300`}>
                    <activity.icon className="w-7 h-7 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-lg font-bold text-[#146c3b] mb-2 group-hover:text-[#0d4a28] transition-colors">
                      {activity.title}
                    </h4>
                    <div className="flex flex-wrap gap-3 mb-3">
                      <span className="flex items-center gap-1 text-xs text-gray-500">
                        <Calendar className="w-3 h-3" />
                        {activity.date}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-gray-500">
                        <MapPin className="w-3 h-3" />
                        {activity.location}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {activity.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Show More Activities Button */}
          {activities.length > (isMobile ? 1 : 6) && (
            <div className="text-center mt-12">
              <button
                onClick={() => setShowAllActivities(!showAllActivities)}
                className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-[#146c3b] text-white font-bold hover:bg-[#0d4a28] transition-all duration-300 group shadow-lg hover:shadow-xl"
              >
                {showAllActivities ? (
                  <>
                    Tampilkan Lebih Sedikit
                    <ChevronUp className="w-5 h-5 group-hover:-translate-y-1 transition-transform" />
                  </>
                ) : (
                  <>
                    Lihat Semua Kegiatan
                    <ChevronDown className="w-5 h-5 group-hover:translate-y-1 transition-transform" />
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Statistics */}
        <div className={`transition-all duration-700 delay-600 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat, index) => (
              <div 
                key={index}
                className="p-6 rounded-2xl bg-gradient-to-br from-[#146c3b] to-[#0d4a28] text-white text-center"
              >
                <stat.icon className="w-8 h-8 mx-auto mb-3 text-[#eab308]" />
                <div className="text-2xl md:text-3xl font-bold mb-1">{stat.value}</div>
                <div className="text-white/80 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
          </>
        )}
      </div>
    </section>
  );
};

export default Gallery;
