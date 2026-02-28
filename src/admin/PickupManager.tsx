import { useState, useEffect } from 'react';
import { Truck, Phone, MapPin, Calendar, CheckCircle2, Clock, X, User, MessageSquare, Loader2 } from 'lucide-react';
import { db } from '../firebase';
import { 
  collection, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy, 
  serverTimestamp,
  addDoc
} from 'firebase/firestore';

interface PickupRequest {
  id: string;
  name: string;
  phone: string;
  address: string;
  message: string;
  pickupDate: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
}

const PickupManager = () => {
  const [pickups, setPickups] = useState<PickupRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'confirmed' | 'completed'>('all');

  useEffect(() => {
    const fetchPickups = async () => {
      try {
        const q = query(collection(db, 'pickups'), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as PickupRequest[];
        setPickups(data);
      } catch (error) {
        console.error("Error fetching pickups:", error);
        // Fallback to localStorage
        const saved = localStorage.getItem('lazisnu_pickups');
        if (saved) setPickups(JSON.parse(saved));
      } finally {
        setIsLoading(false);
      }
    };
    fetchPickups();
  }, []);

  const updateStatus = async (id: string, status: PickupRequest['status']) => {
    const pickup = pickups.find(p => p.id === id);
    if (!pickup) return;

    try {
      await updateDoc(doc(db, 'pickups', id), { status });
      setPickups(prev => prev.map(p => 
        p.id === id ? { ...p, status } : p
      ));
      await addActivity(`${status === 'confirmed' ? 'Mengonfirmasi' : status === 'completed' ? 'Menyelesaikan' : 'Membatalkan'} pengajuan jemput: ${pickup.name}`);
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Gagal mengupdate status.");
    }
  };

  const deletePickup = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus pengajuan ini?')) {
      const pickup = pickups.find(p => p.id === id);
      try {
        await deleteDoc(doc(db, 'pickups', id));
        setPickups(prev => prev.filter(p => p.id !== id));
        if (pickup) {
          await addActivity(`Menghapus pengajuan jemput: ${pickup.name}`);
        }
      } catch (error) {
        console.error("Error deleting pickup:", error);
        alert("Gagal menghapus pengajuan.");
      }
    }
  };

  const addActivity = async (activity: string) => {
    try {
      await addDoc(collection(db, 'activities'), {
        text: activity,
        timestamp: serverTimestamp()
      });
      
      const activities = JSON.parse(localStorage.getItem('lazisnu_activities') || '[]');
      activities.unshift({
        text: activity,
        timestamp: Date.now().toString()
      });
      localStorage.setItem('lazisnu_activities', JSON.stringify(activities.slice(0, 20)));
    } catch (error) {
      console.error("Error adding activity:", error);
    }
  };

  const filteredPickups = pickups.filter(p => {
    if (filter === 'all') return true;
    return p.status === filter;
  });

  const getStatusBadge = (status: PickupRequest['status']) => {
    const badges = {
      pending: { bg: 'bg-amber-100', text: 'text-amber-700', label: 'Menunggu' },
      confirmed: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Dikonfirmasi' },
      completed: { bg: 'bg-green-100', text: 'text-green-700', label: 'Selesai' },
      cancelled: { bg: 'bg-red-100', text: 'text-red-700', label: 'Dibatalkan' }
    };
    const badge = badges[status];
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${badge.bg} ${badge.text}`}>
        {badge.label}
      </span>
    );
  };

  const formatDate = (dateString: any) => {
    if (!dateString) return '-';
    try {
      let date: Date;
      
      // Handle Firestore Timestamp object
      if (typeof dateString === 'object' && dateString.toDate && typeof dateString.toDate === 'function') {
        date = dateString.toDate();
      } else if (typeof dateString === 'string' || typeof dateString === 'number') {
        date = dateString.toString().includes('-') || dateString.toString().includes('/') 
          ? new Date(dateString) 
          : new Date(parseInt(dateString.toString()));
      } else {
        return '-';
      }
      
      if (isNaN(date.getTime())) return '-';

      return date.toLocaleString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      console.error("Error formatting date:", e);
      return '-';
    }
  };

  const stats = {
    total: pickups.length,
    pending: pickups.filter(p => p.status === 'pending').length,
    confirmed: pickups.filter(p => p.status === 'confirmed').length,
    completed: pickups.filter(p => p.status === 'completed').length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Pengajuan Jemput LazKoin</h2>
          <p className="text-gray-500 text-sm">Kelola pengajuan penjemputan kotak celengan</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="text-2xl font-bold text-gray-800">{stats.total}</div>
          <div className="text-gray-500 text-sm">Total Pengajuan</div>
        </div>
        <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
          <div className="text-2xl font-bold text-amber-700">{stats.pending}</div>
          <div className="text-amber-600 text-sm">Menunggu</div>
        </div>
        <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
          <div className="text-2xl font-bold text-blue-700">{stats.confirmed}</div>
          <div className="text-blue-600 text-sm">Dikonfirmasi</div>
        </div>
        <div className="bg-green-50 p-4 rounded-xl border border-green-100">
          <div className="text-2xl font-bold text-green-700">{stats.completed}</div>
          <div className="text-green-600 text-sm">Selesai</div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-2">
        {[
          { value: 'all', label: 'Semua' },
          { value: 'pending', label: 'Menunggu' },
          { value: 'confirmed', label: 'Dikonfirmasi' },
          { value: 'completed', label: 'Selesai' }
        ].map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value as any)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === f.value
                ? 'bg-[#146c3b] text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Pickup List */}
      <div className="space-y-4">
        {isLoading && pickups.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 bg-white rounded-xl border border-gray-100">
            <Loader2 className="w-10 h-10 text-[#146c3b] animate-spin mb-4" />
            <p className="text-gray-500">Memuat data pengajuan...</p>
          </div>
        ) : (
          filteredPickups.map((pickup) => (
            <div 
              key={pickup.id}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-100"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-[#146c3b]/10 flex items-center justify-center">
                      <User className="w-5 h-5 text-[#146c3b]" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800">{pickup.name}</h3>
                      {getStatusBadge(pickup.status)}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Phone className="w-4 h-4 text-[#146c3b]" />
                      <a href={`tel:${pickup.phone}`} className="hover:underline">
                        {pickup.phone}
                      </a>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4 text-[#146c3b]" />
                      {pickup.pickupDate 
                        ? (pickup.pickupDate.includes('-') ? new Date(pickup.pickupDate).toLocaleDateString('id-ID') : pickup.pickupDate)
                        : 'Fleksibel'
                      }
                    </div>
                  </div>

                  <div className="flex items-start gap-2 text-sm text-gray-600 mb-3">
                    <MapPin className="w-4 h-4 text-[#146c3b] mt-0.5 flex-shrink-0" />
                    <span>{pickup.address}</span>
                  </div>

                  {pickup.message && (
                    <div className="flex items-start gap-2 text-sm text-gray-600 mb-4 p-3 bg-gray-50 rounded-lg">
                      <MessageSquare className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                      <span>{pickup.message}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Clock className="w-3 h-3" />
                    Diajukan: {formatDate(pickup.createdAt)}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2">
                  {pickup.status === 'pending' && (
                    <button
                      onClick={() => updateStatus(pickup.id, 'confirmed')}
                      className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                      title="Konfirmasi"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                  )}
                  {pickup.status === 'confirmed' && (
                    <button
                      onClick={() => updateStatus(pickup.id, 'completed')}
                      className="p-2 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors"
                      title="Tandai Selesai"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => deletePickup(pickup.id)}
                    className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                    title="Hapus"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {filteredPickups.length === 0 && !isLoading && (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <Truck className="w-12 h-12 mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">Tidak ada pengajuan {filter !== 'all' ? 'dengan status ini' : ''}</p>
        </div>
      )}
    </div>
  );
};

export default PickupManager;
