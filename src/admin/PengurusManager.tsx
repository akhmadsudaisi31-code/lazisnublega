import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Save, User, Briefcase, Phone, Mail, Loader2 } from 'lucide-react';
import { db } from '../firebase';
import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy, 
  serverTimestamp,
  writeBatch
} from 'firebase/firestore';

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

const PengurusManager = () => {
  const [pengurus, setPengurus] = useState<Pengurus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Pengurus>({
    id: '',
    name: '',
    role: '',
    description: '',
    phone: '',
    email: '',
    image: '',
    order: 0
  });

  useEffect(() => {
    const fetchPengurus = async () => {
      try {
        const q = query(collection(db, 'pengurus'), orderBy('order', 'asc'));
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Pengurus[];
        setPengurus(data);
      } catch (error) {
        console.error("Error fetching pengurus:", error);
        // Fallback to localStorage
        const saved = localStorage.getItem('lazisnu_pengurus');
        if (saved) setPengurus(JSON.parse(saved));
      } finally {
        setIsLoading(false);
      }
    };
    fetchPengurus();
  }, []);

  const handleAdd = () => {
    setEditingId(null);
    setFormData({
      id: Date.now().toString(),
      name: '',
      role: '',
      description: '',
      phone: '',
      email: '',
      image: '',
      order: pengurus.length + 1
    });
    setIsModalOpen(true);
  };

  const handleEdit = (item: Pengurus) => {
    setEditingId(item.id);
    setFormData(item);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus pengurus ini?')) {
      try {
        await deleteDoc(doc(db, 'pengurus', id));
        setPengurus(prev => prev.filter(p => p.id !== id));
        await addActivity(`Menghapus data pengurus`);
      } catch (error) {
        console.error("Error deleting pengurus:", error);
        alert('Gagal menghapus data pengurus.');
      }
    }
  };

  const handleSave = async () => {
    if (!formData.name || !formData.role) {
      alert('Nama dan jabatan wajib diisi!');
      return;
    }

    setIsLoading(true);
    try {
      const { id, ...data } = formData;
      if (editingId) {
        await updateDoc(doc(db, 'pengurus', editingId), data);
        setPengurus(prev => prev.map(p => p.id === editingId ? { ...formData } : p));
        await addActivity(`Mengedit data pengurus: ${formData.name}`);
      } else {
        const docRef = await addDoc(collection(db, 'pengurus'), data);
        setPengurus(prev => [...prev, { ...formData, id: docRef.id }].sort((a,b) => a.order - b.order));
        await addActivity(`Menambah pengurus baru: ${formData.name}`);
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving pengurus:", error);
      alert('Gagal menyimpan data pengurus.');
    } finally {
      setIsLoading(false);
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

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 800000) { // Limit roughly 800KB for Firestore doc size limit
        alert("Ukuran file terlalu besar. Maksimal 800KB.");
        return;
      }
      setIsUploading(true);
      try {
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64data = reader.result as string;
          setFormData({ ...formData, image: base64data });
          setIsUploading(false);
        };
        reader.readAsDataURL(file);
      } catch (error) {
        console.error("Error processing profile image:", error);
        alert("Gagal memproses foto.");
        setIsUploading(false);
      }
    }
  };

  const moveItem = async (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === pengurus.length - 1) return;

    const newPengurus = [...pengurus];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    [newPengurus[index], newPengurus[newIndex]] = [newPengurus[newIndex], newPengurus[index]];
    
    // Update order and save to Firestore
    const updated = newPengurus.map((p, i) => ({ ...p, order: i + 1 }));
    setPengurus(updated);

    try {
      const batch = writeBatch(db);
      updated.forEach((p) => {
        batch.update(doc(db, 'pengurus', p.id), { order: p.order });
      });
      await batch.commit();
    } catch (error) {
      console.error("Error updating order:", error);
      alert("Gagal mengupdate urutan.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Kelola Pengurus</h2>
          <p className="text-gray-500 text-sm">Tambah, edit, atau hapus data pengurus</p>
        </div>
        <button
          onClick={handleAdd}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 bg-[#146c3b] text-white rounded-xl hover:bg-[#0d4a28] transition-colors disabled:opacity-50"
        >
          {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
          Tambah Pengurus
        </button>
      </div>

      {/* Pengurus List */}
      <div className="space-y-4">
        {isLoading && pengurus.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 bg-white rounded-xl border border-gray-100">
            <Loader2 className="w-10 h-10 text-[#146c3b] animate-spin mb-4" />
            <p className="text-gray-500">Memuat data pengurus...</p>
          </div>
        ) : (
          pengurus.sort((a, b) => a.order - b.order).map((item, index) => (
            <div 
              key={item.id}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#146c3b] to-[#0d4a28] flex items-center justify-center flex-shrink-0">
                  {item.image ? (
                    <img 
                      src={item.image} 
                      alt={item.name}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-8 h-8 text-white" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-bold text-gray-800 text-lg">{item.name}</h3>
                      <p className="text-[#146c3b] font-medium">{item.role}</p>
                      <p className="text-gray-500 text-sm mt-1">{item.description}</p>
                      
                      <div className="flex flex-wrap gap-4 mt-3">
                        {item.phone && (
                          <span className="flex items-center gap-1 text-sm text-gray-600">
                            <Phone className="w-4 h-4" />
                            {item.phone}
                          </span>
                        )}
                        {item.email && (
                          <span className="flex items-center gap-1 text-sm text-gray-600">
                            <Mail className="w-4 h-4" />
                            {item.email}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleEdit(item)}
                        className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Order Controls */}
              <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-2">
                <span className="text-sm text-gray-500">Urutan:</span>
                <button
                  onClick={() => moveItem(index, 'up')}
                  disabled={index === 0}
                  className="p-1 rounded hover:bg-gray-100 disabled:opacity-30"
                >
                  ↑
                </button>
                <span className="font-medium text-[#146c3b]">{item.order}</span>
                <button
                  onClick={() => moveItem(index, 'down')}
                  disabled={index === pengurus.length - 1}
                  className="p-1 rounded hover:bg-gray-100 disabled:opacity-30"
                >
                  ↓
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {!isLoading && pengurus.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <User className="w-12 h-12 mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">Belum ada data pengurus</p>
          <button
            onClick={handleAdd}
            className="mt-3 text-[#146c3b] font-medium hover:underline"
          >
            Tambah pengurus pertama
          </button>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-lg my-8">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-800">
                {editingId ? 'Edit Pengurus' : 'Tambah Pengurus Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Image */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Foto Profil
                </label>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                    {formData.image ? (
                      <img 
                        src={formData.image} 
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-8 h-8 text-gray-300" />
                    )}
                  </div>
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="pengurus-image"
                    />
                    <label
                      htmlFor="pengurus-image"
                      className={`inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg cursor-pointer hover:bg-gray-200 transition-colors ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Pilih Foto'}
                    </label>
                  </div>
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Masukkan nama lengkap"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                />
              </div>

              {/* Role */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Jabatan *
                </label>
                <div className="relative">
                  <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    placeholder="Contoh: Ketua LAZISNU"
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Keterangan
                </label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Keterangan tambahan"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nomor Telepon
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+62 8xx-xxxx-xxxx"
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="email@example.com"
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 flex justify-end gap-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleSave}
                disabled={isLoading || isUploading}
                className="px-6 py-3 bg-[#146c3b] text-white rounded-xl hover:bg-[#0d4a28] transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : (editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />)}
                {editingId ? 'Simpan Perubahan' : 'Tambah Pengurus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PengurusManager;
