import { useState, useEffect } from 'react';
import { Save, RefreshCw, Type, Image, Phone, MapPin, Mail, Globe, AlertCircle, Camera, Heart, Grid, Loader2 } from 'lucide-react';
import { db } from '../firebase';
import { doc, getDoc, setDoc, addDoc, collection } from 'firebase/firestore';

interface SiteContent {
  siteTitle: string;
  siteDescription: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage?: string; // Base64 image
  aboutTitle: string;
  aboutText: string;
  visi: string;
  misi: string;
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
  socialFacebook: string;
  socialInstagram: string;
  socialYoutube: string;
  socialWhatsapp: string;
  footerText: string;
  // Gallery Section
  galleryFeaturedTitle: string;
  galleryFeaturedSubtitle: string;
  galleryStatsTotal: string;
  galleryStatsMustahiq: string;
  galleryStatsKegiatan: string;
  galleryStatsDesa: string;
  // Donation Section
  donationWhatsapp: string;
  // Structure Section
  structureImage: string;
  departmentsData?: string; // JSON string of {name: string, tasks: string[]}[]
}

const KontenManager = () => {
  const [content, setContent] = useState<SiteContent>({
    siteTitle: 'LAZISNU Ranting Blega',
    siteDescription: 'Lembaga Amil Zakat Infaq Shadaqah Nahdlatul Ulama Ranting Blega',
    heroTitle: 'LAZISNU Ranting Blega',
    heroSubtitle: 'Menjemput Keberkahan, Menyalurkan Kebaikan',
    heroImage: '/hero-bg.jpg',
    aboutTitle: 'Membangun Kemandirian Umat Melalui ZIS',
    aboutText: 'LAZISNU (Lembaga Amil Zakat, Infaq, dan Shadaqah Nahdlatul Ulama) Ranting Blega adalah lembaga filantropi yang berada di bawah naungan NU Ranting Blega, Kecamatan Blega, Kabupaten Bangkalan, Jawa Timur.',
    visi: 'Menjadi lembaga amil zakat yang amanah, profesional, dan terpercaya dalam mewujudkan masyarakat yang mandiri dan sejahtera.',
    misi: 'Mengoptimalkan pengumpulan dan penyaluran zakat, infaq, dan shadaqah secara tepat sasaran dan transparan.',
    contactPhone: '+62 812-3456-7890',
    contactEmail: 'lazisnu.blega@email.com',
    contactAddress: 'Kecamatan Blega, Kabupaten Bangkalan, Jawa Timur',
    socialFacebook: 'https://facebook.com/lazisnublega',
    socialInstagram: 'https://instagram.com/lazisnublega',
    socialYoutube: 'https://youtube.com/lazisnublega',
    socialWhatsapp: 'https://wa.me/6281234567890',
    footerText: '© 2025 LAZISNU Ranting Blega. All rights reserved.',
    galleryFeaturedTitle: 'Momen Kebaikan Bersama',
    galleryFeaturedSubtitle: 'Setiap momen adalah kesempatan untuk berbagi kebahagiaan dan keberkahan dengan sesama.',
    galleryStatsTotal: 'Rp 500jt+',
    galleryStatsMustahiq: '500+',
    galleryStatsKegiatan: '24',
    galleryStatsDesa: '12',
    donationWhatsapp: '6281234567890',
    structureImage: '/struktur-pengurus.jpg',
    departmentsData: JSON.stringify([
      {
        name: 'Bidang Pengumpulan',
        tasks: ['Pengelolaan kotak amal', 'Penerimaan zakat, infaq, shadaqah', 'Dokumentasi donasi']
      },
      {
        name: 'Bidang Penyaluran',
        tasks: ['Identifikasi mustahiq', 'Penyaluran bantuan', 'Monitoring program']
      },
      {
        name: 'Bidang Humas & Dokumentasi',
        tasks: ['Publikasi kegiatan', 'Media sosial', 'Laporan publik']
      },
      {
        name: 'Bidang Pendayagunaan',
        tasks: ['Program ekonomi umat', 'Pemberdayaan mustahiq', 'Kemitraan strategis']
      }
    ])
  });

  const [isSaved, setIsSaved] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const docRef = doc(db, 'site', 'content');
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setContent(prev => ({ ...prev, ...docSnap.data() }));
        } else {
          // Fallback to localStorage if available
          const saved = localStorage.getItem('lazisnu_content');
          if (saved) {
            setContent(JSON.parse(saved));
          }
        }
      } catch (error) {
        console.error("Error fetching content:", error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchContent();
  }, []);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await setDoc(doc(db, 'site', 'content'), content);
      localStorage.setItem('lazisnu_content', JSON.stringify(content)); // Keep local as cache
      setIsSaved(true);
      await addActivity('Mengupdate konten website');
      setTimeout(() => setIsSaved(false), 3000);
    } catch (error) {
      console.error("Error saving content:", error);
      alert('Gagal menyimpan perubahan. Pastikan Anda memiliki akses.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    if (confirm('Apakah Anda yakin ingin mengembalikan ke pengaturan default?')) {
      localStorage.removeItem('lazisnu_content');
      window.location.reload();
    }
  };

  const addActivity = async (action: string) => {
    try {
      await addDoc(collection(db, 'activities'), {
        text: action,
        timestamp: new Date().toISOString(),
        user: 'Admin'
      });
      
      // Update local for immediate UI if needed elsewhere
      const activities = JSON.parse(localStorage.getItem('lazisnu_activities') || '[]');
      activities.unshift({
        text: action,
        timestamp: Date.now().toString()
      });
      localStorage.setItem('lazisnu_activities', JSON.stringify(activities.slice(0, 20)));
    } catch (error) {
      console.error("Error adding activity:", error);
    }
  };

  const updateContent = (key: keyof SiteContent, value: string) => {
    setContent(prev => ({ ...prev, [key]: value }));
  };

  const tabs = [
    { id: 'general', label: 'Umum', icon: Type },
    { id: 'hero', label: 'Hero Section', icon: Image },
    { id: 'about', label: 'Tentang', icon: Globe },
    { id: 'gallery', label: 'Galeri', icon: Camera },
    { id: 'structure', label: 'Struktur', icon: Grid },
    { id: 'donation', label: 'Donasi', icon: Heart },
    { id: 'contact', label: 'Kontak', icon: Phone }
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-20">
        <Loader2 className="w-8 h-8 text-[#146c3b] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Kelola Konten</h2>
          <p className="text-gray-500 text-sm">Edit teks dan informasi di website</p>
        </div>
          <div className="flex gap-3">
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Reset Default
            </button>
            <button
              onClick={handleSave}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 ${
                isSaved 
                  ? 'bg-green-500 text-white shadow-lg shadow-green-500/30' 
                  : 'bg-[#146c3b] text-white hover:bg-[#0d4a28] hover:shadow-lg hover:shadow-[#146c3b]/30'
              }`}
            >
              <Save className={`w-4 h-4 ${isSaved ? 'scale-110' : ''} transition-transform`} />
              {isSaved ? 'Berhasil Disimpan!' : 'Simpan Perubahan'}
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            </button>
          </div>
        </div>

      {/* Alert */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-amber-800 text-sm font-medium">Perhatian</p>
          <p className="text-amber-700 text-sm">
            Perubahan konten akan langsung terlihat di website setelah disimpan. Pastikan data yang dimasukkan sudah benar.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-[#146c3b] text-[#146c3b]'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Forms */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        {activeTab === 'general' && (
          <div className="space-y-4">
            <h3 className="font-bold text-gray-800 mb-4">Pengaturan Umum</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Judul Website
              </label>
              <input
                type="text"
                value={content.siteTitle}
                onChange={(e) => updateContent('siteTitle', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Deskripsi Website
              </label>
              <input
                type="text"
                value={content.siteDescription}
                onChange={(e) => updateContent('siteDescription', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Teks Footer
              </label>
              <input
                type="text"
                value={content.footerText}
                onChange={(e) => updateContent('footerText', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
              />
            </div>
          </div>
        )}

        {activeTab === 'hero' && (
          <div className="space-y-4">
            <h3 className="font-bold text-gray-800 mb-4">Hero Section</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Judul Hero
              </label>
              <input
                type="text"
                value={content.heroTitle}
                onChange={(e) => updateContent('heroTitle', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subjudul Hero
              </label>
              <input
                type="text"
                value={content.heroSubtitle}
                onChange={(e) => updateContent('heroSubtitle', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
              />
            </div>

            <div className="space-y-4 pt-4">
              <label className="block text-sm font-medium text-gray-700">
                Gambar Latar Belakang Hero *
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-[#146c3b] transition-colors relative">
                {isUploading ? (
                  <div className="py-8">
                    <Loader2 className="w-12 h-12 mx-auto text-[#146c3b] animate-spin mb-3" />
                    <p className="text-gray-500">Sedang mengupload...</p>
                  </div>
                ) : content.heroImage ? (
                  <div className="relative">
                    <img 
                      src={content.heroImage} 
                      alt="Hero BG" 
                      className="max-h-64 mx-auto rounded-lg shadow-md"
                    />
                    <button
                      onClick={() => updateContent('heroImage', '')}
                      className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 shadow-sm"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="py-8">
                    <Image className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                    <p className="text-gray-500 mb-2">Pilih atau upload gambar hero</p>
                    <p className="text-gray-400 text-xs text-start">Gunakan gambar rasio besar (misal 1920x1080) agar tampilan tajam di layar desktop.</p>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  disabled={isUploading}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (file.size > 1000000) {
                        alert("Ukuran file terlalu besar. Maksimal 1MB.");
                        return;
                      }
                      setIsUploading(true);
                      try {
                        const reader = new FileReader();
                        reader.onloadend = async () => {
                          const base64data = reader.result as string;
                          updateContent('heroImage', base64data);
                          setIsUploading(false);
                        };
                        reader.readAsDataURL(file);
                      } catch (error) {
                        console.error("Error processing image:", error);
                        alert("Gagal memproses gambar.");
                        setIsUploading(false);
                      }
                    }
                  }}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'about' && (
          <div className="space-y-4">
            <h3 className="font-bold text-gray-800 mb-4">Tentang Kami</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Judul Utama Tentang Kami
              </label>
              <input
                type="text"
                value={content.aboutTitle}
                onChange={(e) => updateContent('aboutTitle', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Teks Tentang
              </label>
              <textarea
                value={content.aboutText}
                onChange={(e) => updateContent('aboutText', e.target.value)}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Visi
              </label>
              <textarea
                value={content.visi}
                onChange={(e) => updateContent('visi', e.target.value)}
                rows={2}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Misi
              </label>
              <textarea
                value={content.misi}
                onChange={(e) => updateContent('misi', e.target.value)}
                rows={2}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none resize-none"
              />
            </div>
          </div>
        )}

        {activeTab === 'gallery' && (
          <div className="space-y-4">
            <h3 className="font-bold text-gray-800 mb-4">Teks Featured Galeri</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Judul Utama
              </label>
              <input
                type="text"
                value={content.galleryFeaturedTitle}
                onChange={(e) => updateContent('galleryFeaturedTitle', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subtitle / Deskripsi
              </label>
              <textarea
                value={content.galleryFeaturedSubtitle}
                onChange={(e) => updateContent('galleryFeaturedSubtitle', e.target.value)}
                rows={2}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none resize-none"
              />
            </div>

            <h4 className="font-bold text-gray-800 mt-6 mb-4">Statistik</h4>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Total Donasi (contoh: Rp 500jt+)
                </label>
                <input
                  type="text"
                  value={content.galleryStatsTotal}
                  onChange={(e) => updateContent('galleryStatsTotal', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mustahiq Terbantu (contoh: 500+)
                </label>
                <input
                  type="text"
                  value={content.galleryStatsMustahiq}
                  onChange={(e) => updateContent('galleryStatsMustahiq', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Kegiatan Tahun Ini (angka)
                </label>
                <input
                  type="text"
                  value={content.galleryStatsKegiatan}
                  onChange={(e) => updateContent('galleryStatsKegiatan', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Desa Terjangkau (angka)
                </label>
                <input
                  type="text"
                  value={content.galleryStatsDesa}
                  onChange={(e) => updateContent('galleryStatsDesa', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'structure' && (
          <div className="space-y-4">
            <h3 className="font-bold text-gray-800 mb-4">Foto Struktur Organisasi</h3>
            
            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-700">
                Gambar Struktur *
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-[#146c3b] transition-colors relative">
                {isUploading ? (
                  <div className="py-8">
                    <Loader2 className="w-12 h-12 mx-auto text-[#146c3b] animate-spin mb-3" />
                    <p className="text-gray-500">Sedang mengupload...</p>
                  </div>
                ) : content.structureImage ? (
                  <div className="relative">
                    <img 
                      src={content.structureImage} 
                      alt="Struktur" 
                      className="max-h-64 mx-auto rounded-lg"
                    />
                    <button
                      onClick={() => updateContent('structureImage', '')}
                      className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 shadow-sm"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="py-8">
                    <Image className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                    <p className="text-gray-500 mb-2">Pilih atau upload gambar struktur</p>
                    <p className="text-gray-400 text-xs">Rekomendasi ukuran: 1200x800px</p>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  disabled={isUploading}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (file.size > 800000) {
                        alert("Ukuran file terlalu besar. Maksimal 800KB.");
                        return;
                      }
                      setIsUploading(true);
                      try {
                        const reader = new FileReader();
                        reader.onloadend = async () => {
                          const base64data = reader.result as string;
                          updateContent('structureImage', base64data);
                          setIsUploading(false);
                        };
                        reader.readAsDataURL(file);
                      } catch (error) {
                        console.error("Error processing image:", error);
                        alert("Gagal memproses gambar.");
                        setIsUploading(false);
                      }
                    }
                  }}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                />
              </div>
              <div className="flex gap-2 items-center text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
                <AlertCircle className="w-4 h-4 text-amber-500" />
                <span>Tips: Gunakan gambar dengan rasio lanskap (horizontal) untuk tampilan terbaik.</span>
              </div>
            </div>

            <div className="mt-12 pt-8 border-t border-gray-100">
              <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Grid className="w-5 h-5 text-[#146c3b]" />
                Kelola Bidang-Bidang Kepengurusan
              </h3>
              
              <div className="space-y-6">
                {(() => {
                  try {
                    // Fallback to initial hardcoded data if empty to avoid empty editor on first use
                    let deptsJson = content.departmentsData;
                    if (!deptsJson || deptsJson === '[]') {
                      deptsJson = JSON.stringify([
                        { name: 'Bidang Pengumpulan', tasks: ['Pengelolaan kotak amal', 'Penerimaan zakat, infaq, shadaqah', 'Dokumentasi donasi'] },
                        { name: 'Bidang Penyaluran', tasks: ['Identifikasi mustahiq', 'Penyaluran bantuan', 'Monitoring program'] },
                        { name: 'Bidang Humas & Dokumentasi', tasks: ['Publikasi kegiatan', 'Media sosial', 'Laporan publik'] },
                        { name: 'Bidang Pendayagunaan', tasks: ['Program ekonomi umat', 'Pemberdayaan mustahiq', 'Kemitraan strategis'] }
                      ]);
                    }
                    const depts = JSON.parse(deptsJson);
                    return depts.map((dept: any, index: number) => (
                      <div key={index} className="p-5 rounded-xl bg-gray-50 border border-gray-200 relative group">
                        <button 
                          onClick={() => {
                            const newDepts = [...depts];
                            newDepts.splice(index, 1);
                            updateContent('departmentsData', JSON.stringify(newDepts));
                          }}
                          className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                        >
                          <RefreshCw className="w-4 h-4 transform rotate-45" />
                        </button>

                        <div className="grid md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                              Nama Bidang
                            </label>
                            <input 
                              type="text"
                              value={dept.name}
                              onChange={(e) => {
                                const newDepts = [...depts];
                                newDepts[index].name = e.target.value;
                                updateContent('departmentsData', JSON.stringify(newDepts));
                              }}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-[#146c3b] outline-none"
                              placeholder="Contoh: Bidang Pengumpulan"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                              Tugas/Layanan (Satu per baris)
                            </label>
                            <textarea 
                              value={dept.tasks.join('\n')}
                              onChange={(e) => {
                                const newDepts = [...depts];
                                newDepts[index].tasks = e.target.value.split('\n').filter(t => t.trim() !== '');
                                updateContent('departmentsData', JSON.stringify(newDepts));
                              }}
                              rows={4}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-[#146c3b] outline-none resize-none"
                              placeholder="Tuliskan tugas/layanan bidang ini..."
                            />
                          </div>
                        </div>
                      </div>
                    ));
                  } catch (e) {
                    return <p className="text-red-500 text-sm">Error parsing data bidang.</p>;
                  }
                })()}

                <button 
                  onClick={() => {
                    const depts = JSON.parse(content.departmentsData || '[]');
                    depts.push({ name: '', tasks: [] });
                    updateContent('departmentsData', JSON.stringify(depts));
                  }}
                  className="w-full py-4 border-2 border-dashed border-[#146c3b]/30 rounded-xl text-[#146c3b] font-medium hover:bg-[#146c3b]/5 hover:border-[#146c3b] transition-all"
                >
                  + Tambah Bidang Baru
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'donation' && (
          <div className="space-y-4">
            <h3 className="font-bold text-gray-800 mb-4">Pengaturan Donasi</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Phone className="w-4 h-4 inline mr-1" />
                Nomor WhatsApp (tanpa tanda +)
              </label>
              <input
                type="text"
                value={content.donationWhatsapp}
                onChange={(e) => updateContent('donationWhatsapp', e.target.value)}
                placeholder="628123456789"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
              />
              <p className="text-sm text-gray-500 mt-2">
                Nomor ini akan digunakan untuk konfirmasi donasi via WhatsApp.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'contact' && (
          <div className="space-y-4">
            <h3 className="font-bold text-gray-800 mb-4">Informasi Kontak</h3>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Phone className="w-4 h-4 inline mr-1" />
                  Telepon
                </label>
                <input
                  type="text"
                  value={content.contactPhone}
                  onChange={(e) => updateContent('contactPhone', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Mail className="w-4 h-4 inline mr-1" />
                  Email
                </label>
                <input
                  type="email"
                  value={content.contactEmail}
                  onChange={(e) => updateContent('contactEmail', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="w-4 h-4 inline mr-1" />
                Alamat
              </label>
              <textarea
                value={content.contactAddress}
                onChange={(e) => updateContent('contactAddress', e.target.value)}
                rows={2}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none resize-none"
              />
            </div>

            <h4 className="font-bold text-gray-800 mt-6 mb-4">Media Sosial</h4>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Facebook URL
                </label>
                <input
                  type="url"
                  value={content.socialFacebook}
                  onChange={(e) => updateContent('socialFacebook', e.target.value)}
                  placeholder="https://facebook.com/..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Instagram URL
                </label>
                <input
                  type="url"
                  value={content.socialInstagram}
                  onChange={(e) => updateContent('socialInstagram', e.target.value)}
                  placeholder="https://instagram.com/..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  YouTube URL
                </label>
                <input
                  type="url"
                  value={content.socialYoutube}
                  onChange={(e) => updateContent('socialYoutube', e.target.value)}
                  placeholder="https://youtube.com/..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  WhatsApp URL
                </label>
                <input
                  type="url"
                  value={content.socialWhatsapp}
                  onChange={(e) => updateContent('socialWhatsapp', e.target.value)}
                  placeholder="https://wa.me/..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default KontenManager;
