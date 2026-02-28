import { useEffect, useState } from 'react';
import { 
  Calendar, 
  Image, 
  Users, 
  CreditCard, 
  TrendingUp,
  Clock,
  Loader2
} from 'lucide-react';
import DataMigrationTool from './components/DataMigrationTool';
import { db } from '../firebase';
import { 
  collection, 
  getDocs, 
  query, 
  orderBy, 
  limit 
} from 'firebase/firestore';

interface DashboardProps {
  onTabChange?: (tab: string) => void;
}

const Dashboard = ({ onTabChange }: DashboardProps) => {
  const [stats, setStats] = useState({
    kegiatan: 0,
    galeri: 0,
    pengurus: 0,
    rekening: 0
  });

  const [recentActivities, setRecentActivities] = useState<string[]>([]);

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      try {
        // Fetch Counts (Firestore collections)
        const collections = ['kegiatan', 'galeri', 'pengurus', 'rekening'];
        const counts: any = {};
        
        for (const col of collections) {
          const snap = await getDocs(collection(db, col));
          counts[col] = snap.size;
        }
        
        setStats({
          kegiatan: counts.kegiatan || 0,
          galeri: counts.galeri || 0,
          pengurus: counts.pengurus || 0,
          rekening: counts.rekening || 0
        });

        // Fetch Recent Activities from Firestore
        const q = query(
          collection(db, "activities"), 
          orderBy("timestamp", "desc"), 
          limit(5)
        );
        const activitySnap = await getDocs(q);
        const activities = activitySnap.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setRecentActivities(activities as any);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        // Fallback to local for stats if needed
        const k = JSON.parse(localStorage.getItem('lazisnu_kegiatan') || '[]');
        const g = JSON.parse(localStorage.getItem('lazisnu_galeri') || '[]');
        const p = JSON.parse(localStorage.getItem('lazisnu_pengurus') || '[]');
        const r = JSON.parse(localStorage.getItem('lazisnu_rekening') || '[]');
        setStats({ kegiatan: k.length, galeri: g.length, pengurus: p.length, rekening: r.length });
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const statCards = [
    { 
      label: 'Total Kegiatan', 
      value: stats.kegiatan, 
      icon: Calendar, 
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50'
    },
    { 
      label: 'Foto Galeri', 
      value: stats.galeri, 
      icon: Image, 
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50'
    },
    { 
      label: 'Pengurus', 
      value: stats.pengurus, 
      icon: Users, 
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50'
    },
    { 
      label: 'Rekening', 
      value: stats.rekening, 
      icon: CreditCard, 
      color: 'from-amber-500 to-amber-600',
      bgColor: 'bg-amber-50'
    },
  ];

  const quickActions = [
    { label: 'Tambah Kegiatan', tab: 'kegiatan', color: 'bg-blue-500' },
    { label: 'Upload Foto', tab: 'galeri', color: 'bg-purple-500' },
    { label: 'Edit Pengurus', tab: 'pengurus', color: 'bg-green-500' },
    { label: 'Update Rekening', tab: 'rekening', color: 'bg-amber-500' },
  ];

  const formatTime = (timestamp: any) => {
    if (!timestamp) return 'Baru saja';
    try {
      let date: Date;
      
      if (typeof timestamp === 'object' && timestamp.toDate && typeof timestamp.toDate === 'function') {
        date = timestamp.toDate();
      } else {
        const tsValue = typeof timestamp === 'string' ? parseInt(timestamp) : timestamp;
        date = new Date(tsValue);
      }
      
      if (isNaN(date.getTime())) return 'Baru saja';

      return date.toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      console.error("Error formatting time:", e);
      return 'Baru saja';
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-[#146c3b] to-[#0d4a28] rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute inset-0 islamic-pattern opacity-10" />
        <div className="relative z-10">
          <h2 className="text-2xl font-bold mb-2">Selamat Datang, Admin!</h2>
          <p className="text-white/80">
            Kelola konten website LAZISNU Ranting Blega dengan mudah melalui panel ini.
          </p>
        </div>
        <div className="absolute right-6 top-1/2 -translate-y-1/2 w-24 h-24 bg-[#eab308]/20 rounded-full blur-2xl" />
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => (
          <div 
            key={index}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl ${stat.bgColor} flex items-center justify-center`}>
                <stat.icon className={`w-6 h-6 bg-gradient-to-br ${stat.color} bg-clip-text text-transparent`} style={{ color: 'inherit' }} />
              </div>
              <span className="text-3xl font-bold text-gray-800">
                {isLoading ? <Loader2 className="w-6 h-6 animate-spin text-gray-300" /> : stat.value}
              </span>
            </div>
            <p className="text-gray-600 text-sm">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Migration Tool */}
      <DataMigrationTool />

      {/* Quick Actions */}
      <div>
        <h3 className="text-lg font-bold text-gray-800 mb-4">Aksi Cepat</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action, index) => (
            <button
              key={index}
              onClick={() => onTabChange?.(action.tab)}
              className={`${action.color} text-white p-4 rounded-xl hover:opacity-90 transition-opacity flex items-center gap-3 w-full`}
            >
              <TrendingUp className="w-5 h-5" />
              <span className="font-medium">{action.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#146c3b]" />
            Aktivitas Terbaru
          </h3>
        </div>
        <div className="p-6">
          {recentActivities.length > 0 ? (
            <div className="space-y-4">
              {recentActivities.map((activity, index) => (
                <div 
                  key={index}
                  className="flex items-start gap-4 p-4 rounded-xl bg-gray-50"
                >
                  <div className="w-10 h-10 rounded-full bg-[#146c3b]/10 flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5 text-[#146c3b]" />
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-800">{typeof activity === 'string' ? activity : (activity as any).text}</p>
                    <p className="text-gray-500 text-sm mt-1">
                      {typeof activity === 'string' ? 'Baru saja' : formatTime((activity as any).timestamp)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Clock className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>Belum ada aktivitas terbaru</p>
            </div>
          )}
        </div>
      </div>

      {/* Tips */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
        <h4 className="font-bold text-amber-800 mb-2">💡 Tips Penggunaan</h4>
        <ul className="space-y-2 text-amber-700 text-sm">
          <li>• Pastikan untuk selalu mengecek preview sebelum menyimpan perubahan</li>
          <li>• Upload gambar dengan ukuran yang optimal (max 2MB)</li>
          <li>• Data Anda kini tersimpan secara aman di Cloud Firestore.</li>
          <li>• Gunakan tab "Konten" untuk mengubah teks utama website secara real-time.</li>
        </ul>
      </div>
    </div>
  );
};

export default Dashboard;
