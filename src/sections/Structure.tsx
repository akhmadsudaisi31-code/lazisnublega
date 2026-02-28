import { useEffect, useRef, useState } from 'react';
import { Users, User, Phone, Mail, Loader2 } from 'lucide-react';
import { db } from '../firebase';
import { collection, getDocs, doc, getDoc, query, orderBy } from 'firebase/firestore';

interface Pengurus {
  id: string;
  name: string;
  role: string;
  description: string;
  phone: string;
  email: string;
  image: string;
  order: number;
}

const Structure = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [pengurus, setPengurus] = useState<Pengurus[]>([]);
  const [structureImage, setStructureImage] = useState('/struktur-pengurus.jpg');
  const [isLoading, setIsLoading] = useState(true);
  const [departments, setDepartments] = useState<{name: string, tasks: string[]}[]>([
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
  ]);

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
        // 1. Fetch Pengurus
        const q = query(collection(db, 'pengurus'), orderBy('order', 'asc'));
        const pengurusSnap = await getDocs(q);
        const pengurusData = pengurusSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Pengurus[];
        
        if (pengurusData.length > 0) {
          setPengurus(pengurusData);
        } else {
          // Fallback
          const savedPengurus = localStorage.getItem('lazisnu_pengurus');
          if (savedPengurus) setPengurus(JSON.parse(savedPengurus));
        }

        // 2. Fetch Structure Image
        const contentSnap = await getDoc(doc(db, 'site', 'content'));
        if (contentSnap.exists()) {
          const content = contentSnap.data();
          if (content.structureImage) {
            setStructureImage(content.structureImage);
          }
          if (content.departmentsData) {
            try {
              setDepartments(JSON.parse(content.departmentsData));
            } catch (e) {
              console.error("Error parsing departmentsData:", e);
            }
          }
        }
      } catch (error) {
        console.error("Error fetching structure data:", error);
        const savedPengurus = localStorage.getItem('lazisnu_pengurus');
        if (savedPengurus) setPengurus(JSON.parse(savedPengurus));
        const savedContent = localStorage.getItem('lazisnu_content');
        if (savedContent) {
          const content = JSON.parse(savedContent);
          if (content.structureImage) setStructureImage(content.structureImage);
          if (content.departmentsData) {
            try {
              setDepartments(JSON.parse(content.departmentsData));
            } catch (e) {
              console.error("Error parsing cached departmentsData:", e);
            }
          }
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const sortedPengurus = [...pengurus].sort((a, b) => a.order - b.order);

  return (
    <section id="struktur" ref={sectionRef} className="section-padding bg-[#f8faf8] relative overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute top-20 right-20 w-72 h-72 bg-[#146c3b]/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-20 w-72 h-72 bg-[#eab308]/5 rounded-full blur-3xl" />
      </div>

      <div className="container-nu relative z-10">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center p-20">
            <Loader2 className="w-12 h-12 text-[#146c3b] animate-spin mb-4" />
            <p className="text-[#146c3b] font-medium">Memuat data pengurus...</p>
          </div>
        ) : (
          <>
            {/* Section Header */}
        <div className={`text-center mb-16 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#146c3b]/10 mb-4">
            <Users className="w-4 h-4 text-[#146c3b]" />
            <span className="text-[#146c3b] text-sm font-medium">Struktur Organisasi</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-[#146c3b] mb-4">
            Pengurus LAZISNU
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Struktur kepengurusan LAZISNU Ranting Blega yang berkomitmen untuk mengelola amanah zakat, infaq, dan shadaqah dengan profesional.
          </p>
          <div className="w-24 h-1 bg-gradient-to-r from-[#146c3b] to-[#eab308] mx-auto rounded-full mt-4" />
        </div>

        {/* Main Leaders */}
        <div className={`mb-16 transition-all duration-700 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}>
          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            {sortedPengurus.map((leader) => (
              <div 
                key={leader.id}
                className="relative group"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-[#146c3b] to-[#0d4a28] rounded-2xl transform rotate-1 group-hover:rotate-2 transition-transform duration-300 opacity-10" />
                <div className="relative bg-white rounded-2xl p-8 shadow-lg border border-[#146c3b]/10 card-hover">
                  {/* Icon */}
                  <div className={`w-20 h-20 rounded-full bg-gradient-to-br from-[#146c3b] to-[#0d4a28] flex items-center justify-center mx-auto mb-6`}>
                    {leader.image ? (
                      <img 
                        src={leader.image} 
                        alt={leader.name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <User className="w-10 h-10 text-white" />
                    )}
                  </div>
                  
                  {/* Role */}
                  <div className="text-center mb-4">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#146c3b]/10 text-[#146c3b] text-xs font-medium mb-3">
                      {leader.role}
                    </span>
                  </div>
                  
                  {/* Name */}
                  <h3 className="text-xl font-bold text-[#146c3b] text-center mb-2">
                    {leader.name}
                  </h3>
                  
                  {/* Description */}
                  <p className="text-gray-600 text-center text-sm mb-4">
                    {leader.description}
                  </p>

                  {/* Contact */}
                  {(leader.phone || leader.email) && (
                    <div className="pt-4 border-t border-gray-100 space-y-2">
                      {leader.phone && (
                        <a 
                          href={`tel:${leader.phone}`}
                          className="flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-[#146c3b] transition-colors"
                        >
                          <Phone className="w-4 h-4" />
                          {leader.phone}
                        </a>
                      )}
                      {leader.email && (
                        <a 
                          href={`mailto:${leader.email}`}
                          className="flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-[#146c3b] transition-colors"
                        >
                          <Mail className="w-4 h-4" />
                          {leader.email}
                        </a>
                      )}
                    </div>
                  )}

                  {/* Decorative */}
                  <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-[#eab308]/30 rounded-tr-lg" />
                  <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-[#eab308]/30 rounded-bl-lg" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Organization Structure Image */}
        <div className={`mb-16 transition-all duration-700 delay-400 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}>
          <div className="relative rounded-2xl overflow-hidden shadow-xl">
            <img 
              src={structureImage} 
              alt="Struktur Organisasi LAZISNU"
              className="w-full h-[300px] md:h-[400px] object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#146c3b]/80 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <h3 className="text-2xl font-bold mb-2">Struktur Organisasi Lengkap</h3>
              <p className="text-white/80">LAZISNU Ranting Blega - Kecamatan Blega, Kabupaten Bangkalan</p>
            </div>
          </div>
        </div>

        {/* Departments */}
        <div className={`transition-all duration-700 delay-600 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}>
          <h3 className="text-2xl font-bold text-[#146c3b] text-center mb-8">Bidang-Bidang Kepengurusan</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {departments.map((dept, index) => (
              <div 
                key={index}
                className="p-5 rounded-xl bg-white shadow-md border border-[#146c3b]/10 hover:shadow-lg transition-shadow duration-300"
              >
                <h4 className="font-bold text-[#146c3b] mb-3 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#eab308]" />
                  {dept.name}
                </h4>
                <ul className="space-y-2">
                  {dept.tasks.map((task, i) => (
                    <li key={i} className="text-gray-600 text-sm flex items-start gap-2">
                      <span className="text-[#146c3b] mt-1">•</span>
                      {task}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Contact Info */}
        <div className={`mt-12 p-6 rounded-2xl bg-gradient-to-r from-[#146c3b] to-[#0d4a28] text-white transition-all duration-700 delay-800 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}>
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold mb-2">Ingin Bergabung atau Berdonasi?</h3>
              <p className="text-white/80">Hubungi kami untuk informasi lebih lanjut tentang program dan kegiatan LAZISNU Ranting Blega.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a 
                href="tel:+6281234567890" 
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span className="text-sm">Telepon</span>
              </a>
              <a 
                href="mailto:lazisnu.blega@email.com" 
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span className="text-sm">Email</span>
              </a>
            </div>
          </div>
        </div>
      </>
    )}
  </div>
</section>
  );
};

export default Structure;
