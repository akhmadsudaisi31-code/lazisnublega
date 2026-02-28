import { useState, useEffect } from 'react';
import { Copy, Check, Heart, Sparkles, MessageCircle, Loader2 } from 'lucide-react';
import { db } from '../firebase';
import { collection, getDocs, doc, getDoc, query, where } from 'firebase/firestore';

interface Rekening {
  id: string;
  bank: string;
  accountNumber: string;
  accountName: string;
  branch?: string;
  logo?: string;
  isActive: boolean;
}

const Donation = () => {
  const [rekening, setRekening] = useState<Rekening[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [waNumber, setWaNumber] = useState('6281234567890');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // 1. Fetch Rekening (Active only)
        const q = query(collection(db, 'rekening'), where('isActive', '==', true));
        const rekeningSnap = await getDocs(q);
        const rekeningData = rekeningSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Rekening[];
        
        if (rekeningData.length > 0) {
          setRekening(rekeningData);
        } else {
          // Fallback to local if needed
          const savedRekening = localStorage.getItem('lazisnu_rekening');
          if (savedRekening) {
            setRekening(JSON.parse(savedRekening).filter((r: Rekening) => r.isActive));
          }
        }

        // 2. Fetch WhatsApp from Site Content
        const contentSnap = await getDoc(doc(db, 'site', 'content'));
        if (contentSnap.exists()) {
          const parsed = contentSnap.data();
          if (parsed.donationWhatsapp) {
            setWaNumber(parsed.donationWhatsapp);
          }
        }
      } catch (error) {
        console.error("Error fetching donation data:", error);
        // Fallback to local if needed
        const savedRekening = localStorage.getItem('lazisnu_rekening');
        if (savedRekening) {
          setRekening(JSON.parse(savedRekening).filter((r: Rekening) => r.isActive));
        }
        const savedContent = localStorage.getItem('lazisnu_content');
        if (savedContent) {
          const parsed = JSON.parse(savedContent);
          if (parsed.donationWhatsapp) setWaNumber(parsed.donationWhatsapp);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleConfirm = () => {
    const message = encodeURIComponent("Assalamualaikum, saya ingin konfirmasi donasi ke LAZISNU Blega.");
    window.open(`https://wa.me/${waNumber}?text=${message}`, '_blank');
  };

  return (
    <section id="donasi" className="section-padding bg-gradient-to-b from-[#f8faf8] to-[#e8f5e9] relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#146c3b]/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#eab308]/5 rounded-full blur-3xl" />
      <div className="absolute top-20 right-10 w-24 h-24 border-2 border-[#146c3b]/10 rounded-full animate-float" />
      <div className="absolute bottom-20 left-10 w-32 h-32 border-2 border-[#eab308]/20 rounded-full animate-pulse-slow" />

      <div className="container-nu relative z-10">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center p-20">
            <Loader2 className="w-12 h-12 text-[#146c3b] animate-spin mb-4" />
            <p className="text-[#146c3b] font-medium">Memuat data donasi...</p>
          </div>
        ) : (
          <>
            <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#146c3b]/10 mb-4 animate-fade-in-up">
            <Heart className="w-4 h-4 text-[#146c3b]" />
            <span className="text-[#146c3b] text-sm font-medium">Salurkan Infaq & Shadaqah</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-[#146c3b] mb-4 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            Mari Berbagi Kebahagiaan
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            Harta tidak akan berkurang karena sedekah. Salurkan donasi terbaik Anda melalui rekening resmi LAZISNU Ranting Blega.
          </p>
          <div className="w-24 h-1 bg-gradient-to-r from-[#146c3b] to-[#eab308] mx-auto rounded-full mt-4 animate-fade-in-up" style={{ animationDelay: '0.3s' }} />
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 justify-center max-w-5xl mx-auto">
          {rekening.map((item, index) => (
            <div 
              key={item.id}
              className="bg-white rounded-2xl p-6 shadow-xl shadow-[#146c3b]/5 border border-[#146c3b]/10 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 animate-fade-in-up"
              style={{ animationDelay: `${0.4 + (index * 0.1)}s` }}
            >
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#146c3b] to-[#0d4a28] flex items-center justify-center text-white font-bold text-xl">
                  {item.bank.substring(0, 1)}
                </div>
                {item.id === '1' && (
                  <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-bold flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    Utama
                  </span>
                )}
              </div>
              
              <h3 className="font-bold text-gray-800 text-lg mb-1">{item.bank}</h3>
              <div className="mb-4"></div>
              
              <div className="bg-gray-50 rounded-xl p-4 mb-4 group relative overflow-hidden">
                <p className="text-gray-500 text-xs mb-1">Nomor Rekening</p>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xl font-bold text-[#146c3b] tracking-wider">
                    {item.accountNumber}
                  </span>
                  <button
                    onClick={() => copyToClipboard(item.accountNumber, item.id)}
                    className="p-2 rounded-lg bg-white/50 hover:bg-white text-gray-500 hover:text-[#146c3b] transition-all shadow-sm"
                    title="Salin Nomor Rekening"
                  >
                    {copiedId === item.id ? (
                      <Check className="w-5 h-5 text-green-600" />
                    ) : (
                      <Copy className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="text-center">
                <p className="text-sm text-gray-500">Atas Nama</p>
                <p className="font-medium text-gray-800">{item.accountName}</p>
              </div>
            </div>
          ))}

          {/* Konfirmasi Card */}
          <div 
            className="bg-gradient-to-br from-[#146c3b] to-[#0d4a28] rounded-2xl p-6 shadow-xl text-white flex flex-col justify-center items-center text-center animate-fade-in-up"
            style={{ animationDelay: `${0.4 + (rekening.length * 0.1)}s` }}
          >
            <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mb-4 animate-pulse-slow">
              <MessageCircle className="w-8 h-8 text-[#eab308]" />
            </div>
            <h3 className="font-bold text-xl mb-2">Sudah Transfer?</h3>
            <p className="text-white/80 text-sm mb-6">
              Jangan lupa konfirmasi donasi Anda agar dapat kami catat dan salurkan dengan amanah.
            </p>
            <button
              onClick={handleConfirm}
              className="w-full py-3 rounded-xl bg-[#eab308] text-[#0d4a28] font-bold hover:bg-white transition-colors flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-5 h-5" />
              Konfirmasi via WhatsApp
            </button>
          </div>
        </div>
      </>
    )}
  </div>
</section>
  );
};

export default Donation;
