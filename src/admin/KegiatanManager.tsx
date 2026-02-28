import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Calendar, MapPin, X, Save, Image as ImageIcon, Loader2, ArrowUp, ArrowDown } from 'lucide-react';
import { db } from '../firebase';
import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  serverTimestamp,
  writeBatch
} from 'firebase/firestore';

interface Kegiatan {
  id: string;
  title: string;
  date: string;
  location: string;
  description: string;
  image: string;
  category: string;
  order: number;
}

const KegiatanManager = () => {
  const [kegiatan, setKegiatan] = useState<Kegiatan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Kegiatan>({
    id: '',
    title: '',
    date: '',
    location: '',
    description: '',
    image: '',
    category: 'umum',
    order: 0
  });

  useEffect(() => {
    const fetchKegiatan = async () => {
      try {
        const q = query(collection(db, 'kegiatan'));
        const querySnapshot = await getDocs(q);
        let data = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Kegiatan[];

        // Sort: by order (asc), then by date (desc) for items without order
        data.sort((a, b) => {
          if (a.order && b.order) return a.order - b.order;
          if (a.order) return -1;
          if (b.order) return 1;
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        });

        // Migration: If no order exists, assign them
        if (data.some(item => !item.order)) {
          data.forEach((item, i) => item.order = i + 1);
        }

        setKegiatan(data);
      } catch (error) {
        console.error("Error fetching kegiatan:", error);
        // Fallback to localStorage
        const saved = localStorage.getItem('lazisnu_kegiatan');
        if (saved) setKegiatan(JSON.parse(saved));
      } finally {
        setIsLoading(false);
      }
    };
    fetchKegiatan();
  }, []);

  const handleAdd = () => {
    setEditingId(null);
    setFormData({
      id: Date.now().toString(),
      title: '',
      date: '',
      location: '',
      description: '',
      image: '',
      category: 'umum',
      order: kegiatan.length + 1
    });
    setIsModalOpen(true);
  };

  const handleEdit = (item: Kegiatan) => {
    setEditingId(item.id);
    setFormData(item);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus kegiatan ini?')) {
      try {
        await deleteDoc(doc(db, 'kegiatan', id));
        setKegiatan(prev => prev.filter(k => k.id !== id));
        await addActivity(`Menghapus kegiatan`);
      } catch (error) {
        console.error("Error deleting kegiatan:", error);
        alert('Gagal menghapus kegiatan.');
      }
    }
  };

  const handleSave = async () => {
    if (!formData.title || !formData.date) {
      alert('Judul dan tanggal wajib diisi!');
      return;
    }

    setIsLoading(true);
    try {
      const { id, ...data } = formData;
      if (editingId) {
        await updateDoc(doc(db, 'kegiatan', editingId), data);
        setKegiatan(prev => prev.map(k => k.id === editingId ? { ...formData } : k));
        await addActivity(`Mengedit kegiatan: ${formData.title}`);
      } else {
        const docRef = await addDoc(collection(db, 'kegiatan'), data);
        setKegiatan(prev => [{ ...formData, id: docRef.id }, ...prev]);
        await addActivity(`Menambah kegiatan baru: ${formData.title}`);
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving kegiatan:", error);
      alert('Gagal menyimpan kegiatan.');
    } finally {
      setIsLoading(false);
    }
  };

  const moveKegiatan = async (id: string, direction: 'up' | 'down') => {
    const index = kegiatan.findIndex(item => item.id === id);
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === kegiatan.length - 1)) return;

    const newKegiatan = [...kegiatan];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    [newKegiatan[index], newKegiatan[swapIndex]] = [newKegiatan[swapIndex], newKegiatan[index]];
    
    // Update order
    newKegiatan.forEach((p, i) => p.order = i + 1);
    setKegiatan(newKegiatan);

    try {
      const batch = writeBatch(db);
      newKegiatan.forEach((p) => {
        batch.update(doc(db, 'kegiatan', p.id), { order: p.order });
      });
      await batch.commit();
    } catch (error) {
      console.error("Error updating order:", error);
      alert("Gagal mengupdate urutan.");
    }
  };

  const addActivity = async (activity: string) => {
    try {
      await addDoc(collection(db, 'activities'), {
        text: activity,
        timestamp: serverTimestamp()
      });
      
      // Update local storage for immediate UI feedback if needed, 
      // but in this project activities are managed via Firestore now
      const localActivities = JSON.parse(localStorage.getItem('lazisnu_activities') || '[]');
      localActivities.unshift({
        text: activity,
        timestamp: Date.now().toString()
      });
      localStorage.setItem('lazisnu_activities', JSON.stringify(localActivities.slice(0, 20)));
    } catch (error) {
      console.error("Error adding activity:", error);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
          setFormData({ ...formData, image: base64data });
          setIsUploading(false);
        };
        reader.readAsDataURL(file);
      } catch (error) {
        console.error("Error processing image:", error);
        alert("Gagal memproses gambar.");
        setIsUploading(false);
      }
    }
  };

  const categories = [
    { value: 'umum', label: 'Umum' },
    { value: 'bantuan', label: 'Bantuan' },
    { value: 'santunan', label: 'Santunan' },
    { value: 'lazkoin', label: 'LazKoin' },
    { value: 'kesehatan', label: 'Kesehatan' },
    { value: 'pendidikan', label: 'Pendidikan' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Kelola Kegiatan</h2>
          <p className="text-gray-500 text-sm">Tambah, edit, atau hapus kegiatan LAZISNU</p>
        </div>
        <button
          onClick={handleAdd}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 bg-[#146c3b] text-white rounded-xl hover:bg-[#0d4a28] transition-colors disabled:opacity-50"
        >
          {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
          Tambah Kegiatan
        </button>
      </div>

      {/* Kegiatan List */}
      <div className="grid gap-4">
        {isLoading && kegiatan.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 bg-white rounded-xl border border-gray-100">
            <Loader2 className="w-10 h-10 text-[#146c3b] animate-spin mb-4" />
            <p className="text-gray-500">Memuat data...</p>
          </div>
        ) : (
          kegiatan.map((item, index) => (
          <div 
            key={item.id}
            className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start gap-4">
              <div className="w-24 h-24 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden">
                {item.image ? (
                  <img 
                    src={item.image} 
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ImageIcon className="w-8 h-8 text-gray-300" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-block px-2 py-1 rounded-full bg-[#146c3b]/10 text-[#146c3b] text-xs font-medium mb-2">
                      {categories.find(c => c.value === item.category)?.label || item.category}
                    </span>
                    <h3 className="font-bold text-gray-800 mb-1">{item.title}</h3>
                    <div className="flex flex-wrap gap-3 text-sm text-gray-500 mb-2">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {(() => {
                          try {
                            const d = item.date;
                            let date: Date;
                            if (d && typeof d === 'object' && (d as any).toDate) {
                              date = (d as any).toDate();
                            } else {
                              date = new Date(d as string);
                            }
                            return isNaN(date.getTime()) ? '-' : date.toLocaleDateString('id-ID', { 
                              day: 'numeric', 
                              month: 'long', 
                              year: 'numeric' 
                            });
                          } catch (e) {
                            return '-';
                          }
                        })()}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {item.location}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm line-clamp-2">{item.description}</p>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => moveKegiatan(item.id, 'up')}
                        disabled={index === 0}
                        className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-[#146c3b] disabled:opacity-0"
                        title="Naikkan"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => moveKegiatan(item.id, 'down')}
                        disabled={index === kegiatan.length - 1}
                        className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-[#146c3b] disabled:opacity-0"
                        title="Turunkan"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEdit(item)}
                        className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-2 hover:bg-red-50 text-red-600 rounded-lg"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          ))
        )}
      </div>

      {kegiatan.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <Calendar className="w-12 h-12 mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">Belum ada kegiatan</p>
          <button
            onClick={handleAdd}
            className="mt-3 text-[#146c3b] font-medium hover:underline"
          >
            Tambah kegiatan pertama
          </button>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-800">
                {editingId ? 'Edit Kegiatan' : 'Tambah Kegiatan Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gambar Kegiatan
                </label>
                <div className="flex items-center gap-4">
                  <div className="w-32 h-32 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden">
                    {formData.image ? (
                      <img 
                        src={formData.image} 
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="w-10 h-10 text-gray-300" />
                    )}
                  </div>
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="image-upload"
                    />
                    <label
                      htmlFor="image-upload"
                      className={`inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg cursor-pointer hover:bg-gray-200 transition-colors ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
                      {isUploading ? 'Uploading...' : 'Pilih Gambar'}
                    </label>
                    <p className="text-xs text-gray-500 mt-2">atau masukkan URL gambar:</p>
                    <input
                      type="text"
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      placeholder="/gambar.jpg atau https://..."
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Judul Kegiatan *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Masukkan judul kegiatan"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Kategori
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                >
                  {categories.map(cat => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </div>

              {/* Date & Location */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tanggal *
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Lokasi
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="Masukkan lokasi"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Deskripsi
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Masukkan deskripsi kegiatan"
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none resize-none"
                />
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t border-gray-100 p-6 flex justify-end gap-3">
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
                {editingId ? 'Simpan Perubahan' : 'Tambah Kegiatan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KegiatanManager;
