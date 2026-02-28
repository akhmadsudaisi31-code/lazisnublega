import { useState, useEffect } from 'react';
import { MapPin, Phone, Mail, ExternalLink, Heart, Facebook, Instagram, Youtube, MessageCircle } from 'lucide-react';
import { db } from '../firebase';
import { collection, getDocs, doc, getDoc, query, where } from 'firebase/firestore';

interface SiteContent {
  siteTitle: string;
  siteDescription: string;
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
  socialFacebook: string;
  socialInstagram: string;
  socialYoutube: string;
  socialWhatsapp: string;
  footerText: string;
}

interface Rekening {
  id: string;
  bank: string;
  accountNumber: string;
  accountName: string;
  branch?: string;
  logo?: string;
  isActive: boolean;
}

const Footer = () => {
  const [content, setContent] = useState<SiteContent>({
    siteTitle: 'LAZISNU Ranting Blega',
    siteDescription: 'Lembaga Amil Zakat Infaq Shadaqah Nahdlatul Ulama Ranting Blega',
    contactPhone: '+62 812-3456-7890',
    contactEmail: 'lazisnu.blega@email.com',
    contactAddress: 'Kecamatan Blega, Kabupaten Bangkalan, Jawa Timur',
    socialFacebook: '#',
    socialInstagram: '#',
    socialYoutube: '#',
    socialWhatsapp: '#',
    footerText: '© 2025 LAZISNU Ranting Blega. All rights reserved.'
  });

  const [rekening, setRekening] = useState<Rekening[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Fetch Content
        const contentSnap = await getDoc(doc(db, 'site', 'content'));
        if (contentSnap.exists()) {
          setContent(contentSnap.data() as SiteContent);
        } else {
          // Fallback to localStorage
          const savedContent = localStorage.getItem('lazisnu_content');
          if (savedContent) {
            setContent(JSON.parse(savedContent));
          }
        }

        // 2. Fetch Rekening (Active only)
        const q = query(collection(db, 'rekening'), where('isActive', '==', true));
        const rekeningSnap = await getDocs(q);
        const rekeningData = rekeningSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Rekening[];
        
        if (rekeningData.length > 0) {
          setRekening(rekeningData);
        } else {
          // Fallback to localStorage
          const savedRekening = localStorage.getItem('lazisnu_rekening');
          if (savedRekening) {
            setRekening(JSON.parse(savedRekening).filter((r: Rekening) => r.isActive));
          }
        }
      } catch (error) {
        console.error("Error fetching footer data:", error);
      }
    };

    fetchData();
  }, []);

  const quickLinks = [
    { name: 'Beranda', href: '#beranda' },
    { name: 'Tentang Kami', href: '#tentang' },
    { name: 'Program', href: '#program' },
    { name: 'Jemput LazKoin', href: '#jemput-lazkoin' },
    { name: 'Struktur', href: '#struktur' },
    { name: 'Galeri', href: '#galeri' }
  ];

  const programs = [
    { name: 'LazKoin', href: '#program' },
    { name: 'Lazisnu Care', href: '#program' },
    { name: 'Bantuan Kaget', href: '#program' }
  ];

  const socialLinks = [
    { icon: Facebook, href: content.socialFacebook, label: 'Facebook' },
    { icon: Instagram, href: content.socialInstagram, label: 'Instagram' },
    { icon: Youtube, href: content.socialYoutube, label: 'YouTube' },
    { icon: MessageCircle, href: content.socialWhatsapp, label: 'WhatsApp' }
  ];

  const scrollToSection = (href: string) => {
    const id = href.replace('#', '');
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer id="kontak" className="relative bg-[#0d4a28] text-white overflow-hidden">
      {/* Islamic Pattern Overlay */}
      <div className="absolute inset-0 islamic-pattern opacity-10" />

      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#146c3b] via-[#eab308] to-[#146c3b]" />

      <div className="container-nu relative z-10">
        {/* Main Footer Content */}
        <div className="py-16 grid md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* About */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#eab308] to-[#ca8a04] flex items-center justify-center">
                <Heart className="w-6 h-6 text-[#146c3b]" />
              </div>
              <div>
                <h3 className="text-xl font-bold">LAZISNU</h3>
                <p className="text-white/70 text-sm">Ranting Blega</p>
              </div>
            </div>
            <p className="text-white/80 text-sm leading-relaxed mb-6">
              {content.siteDescription}
            </p>
            {/* Social Links */}
            <div className="flex gap-3">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="w-10 h-10 rounded-lg bg-white/10 hover:bg-[#eab308] flex items-center justify-center transition-all duration-300 group"
                >
                  <social.icon className="w-5 h-5 text-white group-hover:text-[#146c3b] transition-colors" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-bold mb-6 flex items-center gap-2">
              <div className="w-1 h-5 bg-[#eab308] rounded-full" />
              Tautan Cepat
            </h4>
            <ul className="space-y-3">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <button
                    onClick={() => scrollToSection(link.href)}
                    className="text-white/80 hover:text-[#eab308] transition-colors text-sm flex items-center gap-2 group"
                  >
                    <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    {link.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Programs */}
          <div>
            <h4 className="text-lg font-bold mb-6 flex items-center gap-2">
              <div className="w-1 h-5 bg-[#eab308] rounded-full" />
              Program Kami
            </h4>
            <ul className="space-y-3">
              {programs.map((program, index) => (
                <li key={index}>
                  <button
                    onClick={() => scrollToSection(program.href)}
                    className="text-white/80 hover:text-[#eab308] transition-colors text-sm flex items-center gap-2 group"
                  >
                    <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    {program.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Rekening */}
          <div>
            <h4 className="text-lg font-bold mb-6 flex items-center gap-2">
              <div className="w-1 h-5 bg-[#eab308] rounded-full" />
              Hubungi Kami
            </h4>
            <ul className="space-y-4 mb-6">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#eab308] flex-shrink-0 mt-0.5" />
                <span className="text-white/80 text-sm">
                  {content.contactAddress}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-[#eab308] flex-shrink-0" />
                <a href={`tel:${content.contactPhone}`} className="text-white/80 hover:text-[#eab308] transition-colors text-sm">
                  {content.contactPhone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-[#eab308] flex-shrink-0" />
                <a href={`mailto:${content.contactEmail}`} className="text-white/80 hover:text-[#eab308] transition-colors text-sm">
                  {content.contactEmail}
                </a>
              </li>
            </ul>

            {/* Rekening Donasi */}
            {rekening.length > 0 && (
              <div className="pt-4 border-t border-white/10">
                <h5 className="font-medium text-white/90 mb-3 text-sm">Rekening Donasi:</h5>
                <div className="space-y-2">
                  {rekening.slice(0, 2).map((rek) => (
                    <div key={rek.id} className="bg-white/10 rounded-lg p-2">
                      <p className="text-xs text-white/70">{rek.bank}</p>
                      <p className="text-sm font-mono font-medium">{rek.accountNumber}</p>
                      <p className="text-xs text-white/60">a.n. {rek.accountName}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-6 border-t border-white/10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-white/60 text-sm text-center md:text-left">
              {content.footerText}
            </p>
            <p className="text-white/60 text-sm flex items-center gap-1">
              Dibuat dengan <Heart className="w-4 h-4 text-[#eab308] fill-[#eab308]" /> untuk umat
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
