import { useState, useEffect, useRef } from 'react';
import { 
  Phone, 
  MapPin, 
  User, 
  MessageSquare, 
  Send, 
  CheckCircle2,
  Coins,
  Truck,
  Clock,
  Shield
} from 'lucide-react';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp, doc, getDoc } from 'firebase/firestore';

const JemputLazKoin = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    message: '',
    pickupDate: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [contactInfo, setContactInfo] = useState({
    phone: '0812-3456-7890',
    whatsapp: '6281234567890'
  });

  useEffect(() => {
    const fetchContact = async () => {
      try {
        const docRef = doc(db, 'site', 'content');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setContactInfo({
            phone: data.contactPhone || '0812-3456-7890',
            whatsapp: data.donationWhatsapp || '6281234567890'
          });
        }
      } catch (error) {
        console.error("Error fetching contact for pickup:", error);
      }
    };
    fetchContact();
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Save to Firestore
      await addDoc(collection(db, 'pickups'), {
        ...formData,
        status: 'pending',
        createdAt: serverTimestamp()
      });

      setIsSubmitted(true);
      
      // Reset form
      setFormData({
        name: '',
        phone: '',
        address: '',
        message: '',
        pickupDate: ''
      });
    } catch (error) {
      console.error("Error submitting pickup request:", error);
      alert("Gagal mengirim pengajuan. Silakan coba lagi nanti.");
    } finally {
      setIsSubmitting(false);
    }

    // Reset success state after 5 seconds
    setTimeout(() => {
      setIsSubmitted(false);
    }, 5000);
  };

  const features = [
    {
      icon: Truck,
      title: 'Penjemputan Gratis',
      description: 'Petugas kami akan menjemput kotak celengan LazKoin di lokasi Anda tanpa biaya'
    },
    {
      icon: Clock,
      title: 'Jadwal Fleksibel',
      description: 'Pilih jadwal penjemputan yang sesuai dengan waktu luang Anda'
    },
    {
      icon: Shield,
      title: 'Aman & Terpercaya',
      description: 'Petugas beridentitas resmi LAZISNU dengan surat tugas'
    }
  ];

  const steps = [
    { number: '1', text: 'Isi formulir penjemputan' },
    { number: '2', text: 'Tunggu konfirmasi petugas' },
    { number: '3', text: 'Petugas datang menjemput' }
  ];

  return (
    <section id="jemput-lazkoin" ref={sectionRef} className="section-padding bg-gradient-to-br from-[#146c3b] to-[#0d4a28] relative overflow-hidden">
      {/* Islamic Pattern Overlay */}
      <div className="absolute inset-0 islamic-pattern opacity-10" />
      
      {/* Decorative Elements */}
      <div className="absolute top-20 right-20 w-64 h-64 bg-[#eab308]/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-20 w-48 h-48 bg-white/5 rounded-full blur-3xl" />

      <div className="container-nu relative z-10">
        {/* Section Header */}
        <div className={`text-center mb-12 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-4">
            <Truck className="w-4 h-4 text-[#eab308]" />
            <span className="text-white/90 text-sm font-medium">Layanan Penjemputan</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Jemput <span className="text-[#eab308]">LazKoin</span>
          </h2>
          <p className="text-white/80 max-w-2xl mx-auto">
            Tidak sempat mengantar kotak celengan LazKoin? Biarkan petugas kami yang menjemput!
          </p>
          <div className="w-24 h-1 bg-gradient-to-r from-[#eab308] to-white/30 mx-auto rounded-full mt-4" />
        </div>

        <div className="grid lg:grid-cols-2 gap-10 items-start">
          {/* Left Content */}
          <div className={`space-y-8 transition-all duration-700 delay-200 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8'}`}>
            {/* Features */}
            <div className="space-y-4">
              {features.map((feature, index) => (
                <div 
                  key={index}
                  className="flex items-start gap-4 p-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#eab308] flex items-center justify-center flex-shrink-0">
                    <feature.icon className="w-6 h-6 text-[#146c3b]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white mb-1">{feature.title}</h3>
                    <p className="text-white/70 text-sm">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Steps */}
            <div className="p-6 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10">
              <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                <Coins className="w-5 h-5 text-[#eab308]" />
                Cara Pengajuan
              </h3>
              <div className="flex flex-wrap gap-4">
                {steps.map((step, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#eab308] flex items-center justify-center">
                      <span className="text-[#146c3b] font-bold text-sm">{step.number}</span>
                    </div>
                    <span className="text-white/80 text-sm">{step.text}</span>
                    {index < steps.length - 1 && (
                      <div className="hidden sm:block w-8 h-px bg-white/20" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Contact Info */}
            <div className="p-6 rounded-xl bg-[#eab308] text-[#146c3b]">
              <h3 className="font-bold mb-3">Butuh Bantuan?</h3>
              <p className="text-sm mb-4">
                Hubungi petugas LazKoin kami untuk informasi lebih lanjut
              </p>
              <div className="flex flex-wrap gap-3">
                <a 
                  href={`tel:${contactInfo.phone}`} 
                  className="flex items-center gap-2 px-4 py-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  <span className="text-sm font-medium">{contactInfo.phone}</span>
                </a>
                <a 
                  href={`https://wa.me/${contactInfo.whatsapp}`} 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span className="text-sm font-medium">WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Content - Form */}
          <div className={`transition-all duration-700 delay-400 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'}`}>
            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-2xl">
              {isSubmitted ? (
                <div className="text-center py-12">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-100 flex items-center justify-center">
                    <CheckCircle2 className="w-10 h-10 text-green-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">Pengajuan Berhasil!</h3>
                  <p className="text-gray-600 mb-4">
                    Terima kasih! Petugas kami akan menghubungi Anda untuk konfirmasi penjemputan.
                  </p>
                  <div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
                    <p className="text-amber-800 text-sm">
                      <span className="font-medium">Catatan:</span> Pastikan nomor WhatsApp Anda aktif untuk menerima konfirmasi.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="mb-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-1">Formulir Penjemputan</h3>
                    <p className="text-gray-500 text-sm">Isi data berikut untuk mengajukan penjemputan LazKoin</p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nama Lengkap *
                      </label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="text"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="Masukkan nama lengkap"
                          required
                          className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none transition-all"
                        />
                      </div>
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nomor WhatsApp *
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="Contoh: 0812-3456-7890"
                          required
                          className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none transition-all"
                        />
                      </div>
                    </div>

                    {/* Address */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Alamat Lengkap *
                      </label>
                      <div className="relative">
                        <MapPin className="absolute left-4 top-4 w-5 h-5 text-gray-400" />
                        <textarea
                          value={formData.address}
                          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                          placeholder="Masukkan alamat lengkap (RT/RW, Desa, Kecamatan)"
                          required
                          rows={3}
                          className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none transition-all resize-none"
                        />
                      </div>
                    </div>

                    {/* Pickup Date */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Jadwal Penjemputan (Opsional)
                      </label>
                      <input
                        type="date"
                        value={formData.pickupDate}
                        onChange={(e) => setFormData({ ...formData, pickupDate: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none transition-all"
                      />
                      <p className="text-gray-500 text-xs mt-1">
                        *Biarkan kosong jika fleksibel
                      </p>
                    </div>

                    {/* Message */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Pesan Tambahan (Opsional)
                      </label>
                      <div className="relative">
                        <MessageSquare className="absolute left-4 top-4 w-5 h-5 text-gray-400" />
                        <textarea
                          value={formData.message}
                          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                          placeholder="Tambahkan pesan atau catatan khusus"
                          rows={2}
                          className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none transition-all resize-none"
                        />
                      </div>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-4 rounded-xl bg-gradient-to-r from-[#146c3b] to-[#0d4a28] text-white font-medium hover:shadow-lg hover:shadow-[#146c3b]/30 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Mengirim...
                        </>
                      ) : (
                        <>
                          <Send className="w-5 h-5" />
                          Ajukan Penjemputan
                        </>
                      )}
                    </button>

                    <p className="text-center text-gray-500 text-xs">
                      Dengan mengajukan, Anda menyetujui petugas kami menjemput kotak LazKoin di alamat yang diberikan.
                    </p>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default JemputLazKoin;
