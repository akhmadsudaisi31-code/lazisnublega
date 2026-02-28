# LAZISNU Ranting Blega - Website Filantropi

Website resmi Lembaga Amil Zakat, Infaq, dan Shadaqah Nahdlatul Ulama (LAZISNU) Ranting Blega, Kecamatan Blega, Kabupaten Bangkalan. Platform ini dirancang untuk memfasilitasi pengelolaan donasi, publikasi kegiatan, dan transparansi lembaga kepada masyarakat.

## ✨ Fitur Unggulan

- **🚀 Admin Panel Powerfull**: Kelola seluruh konten website (Teks, Gambar, Program, Galeri) secara mandiri tanpa menyentuh kode.
- **📱 Responsive Design**: Tampilan yang optimal di perangkat mobile, tablet, maupun desktop.
- **📸 Galeri & Kegiatan**: Dokumentasi kegiatan terpadu dengan dukungan embed video dari TikTok dan YouTube.
- **💎 Jemput LazKoin**: Fitur khusus untuk manajemen permohonan penjemputan kotak amal/koin NU.
- **📊 Real-time Statistics**: Dashboard statistik donasi dan dampak sosial yang terupdate otomatis.
- **💬 Integrasi WhatsApp**: Mudahkan donatur berkonsultasi langsung dengan admin melalui integrasi tombol chat.

## 🛠️ Teknologi yang Digunakan

- **Frontend**: [React.js](https://reactjs.org/) + [Vite](https://vitejs.dev/)
- **Bahasa**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Backend & Database**: [Firebase](https://firebase.google.com/) (Firestore, Auth, Hosting)
- **Komponen UI**: [Shadcn UI](https://ui.shadcn.com/)

## 🚀 Cara Menjalankan Project Secara Lokal

1. **Clone Repository**

   ```bash
   git clone https://github.com/akhmadsudaisi31-code/lazisnublega.git
   cd lazisnublega/app
   ```

2. **Instal Dependensi**

   ```bash
   npm install
   ```

3. **Konfigurasi Firebase**
   - Buat file `.env` di folder `app/`.
   - Masukkan konfigurasi Firebase Anda (API Key, Auth Domain, dll).

4. **Jalankan Mode Pengembangan**
   ```bash
   npm run dev
   ```
   Website akan berjalan di `http://localhost:5173`.

## 📂 Struktur Folder

- `src/sections/`: Berisi komponen-komponen section halaman utama (Hero, About, Gallery, dll).
- `src/admin/`: Berisi seluruh logika dan tampilan Dashboard Admin.
- `src/components/ui/`: Komponen reusable berbasis Shadcn UI.
- `public/`: Asset statis seperti logo dan gambar default.

## 📄 Lisensi

Proyek ini dikembangkan secara inklusif untuk kemaslahatan umat. Hak cipta konten sepenuhnya milik **LAZISNU Ranting Blega**.

---

_Dibuat dengan ❤️ untuk masyarakat Blega._
