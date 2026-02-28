import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Save, CreditCard, Building2, Copy, Check, Loader2 } from 'lucide-react';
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
  serverTimestamp
} from 'firebase/firestore';

interface Rekening {
  id: string;
  bank: string;
  accountNumber: string;
  accountName: string;
  logo: string;
  isActive: boolean;
}

const RekeningManager = () => {
  const [rekening, setRekening] = useState<Rekening[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Rekening>({
    id: '',
    bank: '',
    accountNumber: '',
    accountName: '',
    logo: '',
    isActive: true
  });

  useEffect(() => {
    const fetchRekening = async () => {
      try {
        const q = query(collection(db, 'rekening'), orderBy('bank', 'asc'));
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Rekening[];
        setRekening(data);
      } catch (error) {
        console.error("Error fetching rekening:", error);
        // Fallback to localStorage
        const saved = localStorage.getItem('lazisnu_rekening');
        if (saved) setRekening(JSON.parse(saved));
      } finally {
        setIsLoading(false);
      }
    };
    fetchRekening();
  }, []);

  const handleAdd = () => {
    setEditingId(null);
    setFormData({
      id: '',
      bank: '',
      accountNumber: '',
      accountName: 'LAZISNU Ranting Blega',
      logo: '',
      isActive: true
    });
    setIsModalOpen(true);
  };

  const handleEdit = (item: Rekening) => {
    setEditingId(item.id);
    setFormData(item);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus rekening ini?')) {
      try {
        await deleteDoc(doc(db, 'rekening', id));
        setRekening(prev => prev.filter(r => r.id !== id));
        await addActivity(`Menghapus rekening bank`);
      } catch (error) {
        console.error("Error deleting rekening:", error);
        alert('Gagal menghapus rekening.');
      }
    }
  };

  const handleToggleActive = async (id: string) => {
    const item = rekening.find(r => r.id === id);
    if (!item) return;
    
    try {
      const newStatus = !item.isActive;
      await updateDoc(doc(db, 'rekening', id), { isActive: newStatus });
      setRekening(prev => prev.map(r => 
        r.id === id ? { ...r, isActive: newStatus } : r
      ));
    } catch (error) {
      console.error("Error toggling status:", error);
      alert("Gagal mengubah status rekening.");
    }
  };

  const handleSave = async () => {
    if (!formData.bank || !formData.accountNumber || !formData.accountName) {
      alert('Bank, nomor rekening, dan nama pemilik wajib diisi!');
      return;
    }

    setIsLoading(true);
    try {
      const { id, ...data } = formData;
      if (editingId) {
        await updateDoc(doc(db, 'rekening', editingId), data);
        setRekening(prev => prev.map(r => r.id === editingId ? { ...formData } : r));
        await addActivity(`Mengedit rekening: ${formData.bank}`);
      } else {
        const docRef = await addDoc(collection(db, 'rekening'), data);
        setRekening(prev => [...prev, { ...formData, id: docRef.id }]);
        await addActivity(`Menambah rekening baru: ${formData.bank}`);
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving rekening:", error);
      alert('Gagal menyimpan rekening.');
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

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const bankOptions = [
    'Bank Syariah Indonesia (BSI)',
    'Bank Muamalat',
    'Bank Mandiri Syariah',
    'Bank BRI Syariah',
    'Bank BCA Syariah',
    'Bank Mega Syariah',
    'Lainnya'
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Kelola Rekening</h2>
          <p className="text-gray-500 text-sm">Tambah, edit, atau hapus rekening donasi</p>
        </div>
        <button
          onClick={handleAdd}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 bg-[#146c3b] text-white rounded-xl hover:bg-[#0d4a28] transition-colors disabled:opacity-50"
        >
          {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
          Tambah Rekening
        </button>
      </div>

      {/* Rekening List */}
      <div className="grid gap-4">
        {isLoading && rekening.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 bg-white rounded-xl border border-gray-100">
            <Loader2 className="w-10 h-10 text-[#146c3b] animate-spin mb-4" />
            <p className="text-gray-500">Memuat data rekening...</p>
          </div>
        ) : (
          rekening.map((item) => (
            <div 
              key={item.id}
              className={`bg-white rounded-xl p-6 shadow-sm border transition-all ${
                item.isActive ? 'border-gray-100' : 'border-gray-200 opacity-60'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#146c3b] to-[#0d4a28] flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-bold text-gray-800">{item.bank}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        item.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {item.isActive ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className="bg-gray-100 rounded-lg px-4 py-2 flex items-center gap-3">
                        <CreditCard className="w-5 h-5 text-[#146c3b]" />
                        <span className="font-mono font-medium text-gray-800">{item.accountNumber}</span>
                        <button
                          onClick={() => copyToClipboard(item.accountNumber, item.id)}
                          className="p-1 rounded hover:bg-gray-200 transition-colors"
                        >
                          {copiedId === item.id ? (
                            <Check className="w-4 h-4 text-green-600" />
                          ) : (
                            <Copy className="w-4 h-4 text-gray-500" />
                          )}
                        </button>
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 mt-2">
                      a.n. <span className="font-medium">{item.accountName}</span>
                    </p>
                  </div>
                </div>
                
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => handleEdit(item)}
                    className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleToggleActive(item.id)}
                    className={`p-2 rounded-lg transition-colors ${
                      item.isActive 
                        ? 'bg-amber-50 text-amber-600 hover:bg-amber-100' 
                        : 'bg-green-50 text-green-600 hover:bg-green-100'
                    }`}
                    title={item.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                  >
                    {item.isActive ? (
                      <span className="text-xs font-medium">Off</span>
                    ) : (
                      <span className="text-xs font-medium">On</span>
                    )}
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
          ))
        )}
      </div>

      {rekening.length === 0 && !isLoading && (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <CreditCard className="w-12 h-12 mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">Belum ada rekening terdaftar</p>
          <button
            onClick={handleAdd}
            className="mt-3 text-[#146c3b] font-medium hover:underline"
          >
            Tambah rekening pertama
          </button>
        </div>
      )}

      {/* Info Card */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h4 className="font-bold text-blue-800 mb-2">ℹ️ Informasi</h4>
        <ul className="space-y-1 text-blue-700 text-sm">
          <li>• Rekening yang aktif akan ditampilkan di halaman donasi website</li>
          <li>• Pastikan data rekening sudah benar sebelum diaktifkan</li>
          <li>• Gunakan nama bank yang jelas untuk memudahkan donatur</li>
        </ul>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-lg my-8">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-800">
                {editingId ? 'Edit Rekening' : 'Tambah Rekening Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Bank */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nama Bank *
                </label>
                <div className="relative">
                  <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    list="bank-list"
                    value={formData.bank}
                    onChange={(e) => setFormData({ ...formData, bank: e.target.value })}
                    placeholder="Contoh: BSI, BRI, Bank Mandiri..."
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                  />
                  <datalist id="bank-list">
                    {bankOptions.map(bank => (
                      <option key={bank} value={bank} />
                    ))}
                  </datalist>
                </div>
              </div>

              {/* Account Number */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nomor Rekening *
                </label>
                <div className="relative">
                  <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={formData.accountNumber}
                    onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                    placeholder="Contoh: 1234567890"
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                  />
                </div>
              </div>

              {/* Account Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nama Pemilik Rekening *
                </label>
                <input
                  type="text"
                  value={formData.accountName}
                  onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                  placeholder="Contoh: LAZISNU Ranting Blega"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                />
              </div>


              {/* Status */}
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-5 h-5 rounded border-gray-300 text-[#146c3b] focus:ring-[#146c3b]"
                />
                <label htmlFor="isActive" className="text-gray-700">
                  Aktifkan rekening ini
                </label>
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
                disabled={isLoading}
                className="px-6 py-3 bg-[#146c3b] text-white rounded-xl hover:bg-[#0d4a28] transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : (editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />)}
                {editingId ? 'Simpan Perubahan' : 'Tambah Rekening'}
              </button>
            </div>
          </div>
        </div>
      )}

      {rekening.length > 0 && (
        <div className="text-center py-4">
          <p className="text-sm text-gray-400">Menampilkan {rekening.length} rekening</p>
        </div>
      )}
    </div>
  );
};

export default RekeningManager;
