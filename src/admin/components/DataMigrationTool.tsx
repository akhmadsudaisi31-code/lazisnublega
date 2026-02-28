import { useState } from 'react';
import { Database, CloudUpload, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import { db } from '../../firebase';
import { doc, setDoc, collection, addDoc } from 'firebase/firestore';

const DataMigrationTool = () => {
  const [status, setStatus] = useState<'idle' | 'migrating' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const migrateData = async () => {
    if (!confirm('Ini akan mengunggah data lokal Anda ke Cloud Firestore. Data yang sudah ada di Cloud mungkin akan tertimpa. Lanjutkan?')) return;

    setStatus('migrating');
    setMessage('Memulai migrasi...');

    try {
      const collections = [
        { key: 'lazisnu_content', col: 'site', isDoc: true, docId: 'content' },
        { key: 'lazisnu_programs', col: 'programs' },
        { key: 'lazisnu_kegiatan', col: 'kegiatan' },
        { key: 'lazisnu_galeri', col: 'galeri' },
        { key: 'lazisnu_pengurus', col: 'pengurus' },
        { key: 'lazisnu_rekening', col: 'rekening' }
      ];

      for (const item of collections) {
        const localData = localStorage.getItem(item.key);
        if (!localData) continue;

        const parsedData = JSON.parse(localData);
        setMessage(`Mengunggah ${item.col}...`);

        if (item.isDoc && item.docId) {
          await setDoc(doc(db, item.col, item.docId), parsedData);
        } else if (Array.isArray(parsedData)) {
          // For collections, we first check if empty to avoid duplicates, 
          // or just push if user confirmed. 
          // Better: just push them all.
          for (const entry of parsedData) {
            const { id, ...dataWithoutId } = entry;
            // Use setDoc with ID if it exists to maintain consistency
            if (id && id.length > 5) { // Simple check for firestore-like IDs
               await setDoc(doc(db, item.col, id), dataWithoutId);
            } else {
               await addDoc(collection(db, item.col), dataWithoutId);
            }
          }
        }
      }

      setStatus('success');
      setMessage('Migrasi Berhasil! Semua data lokal telah dipindahkan ke Cloud Firestore.');
      // Refresh after 2 seconds
      setTimeout(() => window.location.reload(), 2000);
    } catch (error: any) {
      console.error('Migration error:', error);
      setStatus('error');
      setMessage(`Gagal: ${error.message || 'Terjadi kesalahan'}`);
    }
  };

  return (
    <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
          <Database className="w-5 h-5 text-amber-600" />
        </div>
        <div>
          <h3 className="font-bold text-gray-800">Inisialisasi Cloud Database</h3>
          <p className="text-gray-500 text-sm">Pindahkan data lokal (mock data) ke Firebase Firestore</p>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-100 rounded-lg p-4 mb-6">
        <div className="flex gap-2 text-amber-800 text-sm">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <p>
            Gunakan fitur ini hanya jika Anda baru saja menyiapkan Firebase dan ingin memindahkan data yang sudah Anda buat sebelumnya. 
            Data di cloud akan digabungkan atau ditimpa oleh data lokal.
          </p>
        </div>
      </div>

      {status === 'success' ? (
        <div className="flex items-center gap-2 text-green-600 font-medium p-4 bg-green-50 rounded-lg">
          <CheckCircle2 className="w-5 h-5" />
          {message}
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-500">
            {status === 'migrating' ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                {message}
              </span>
            ) : status === 'error' ? (
              <span className="text-red-500">{message}</span>
            ) : (
              'Siap untuk migrasi'
            )}
          </div>
          <button
            onClick={migrateData}
            disabled={status === 'migrating'}
            className="flex items-center gap-2 px-6 py-2 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-colors disabled:opacity-50"
          >
            <CloudUpload className="w-5 h-5" />
            Pindahkan ke Cloud
          </button>
        </div>
      )}
    </div>
  );
};

export default DataMigrationTool;
