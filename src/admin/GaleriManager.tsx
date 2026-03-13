import { useState, useEffect } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  X,
  Image as ImageIcon,
  Upload,
  Grid,
  List,
  Save,
  Loader2,
  ArrowUp,
  ArrowDown
} from "lucide-react";
import { db } from "../firebase";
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
} from "firebase/firestore";

interface GalleryItem {
  id: string;
  title: string;
  image: string;
  category: string;
  date: string;
  type: 'image' | 'video';
  videoUrl?: string; // New: for external video links
  order: number;
  likes?: number;
}

const GaleriManager = () => {
  const [galeri, setGaleri] = useState<GalleryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [formData, setFormData] = useState<GalleryItem>({
    id: "",
    title: "",
    image: "",
    category: "kegiatan",
    date: new Date().toISOString().split("T")[0],
    type: "image",
    videoUrl: "",
    order: 0,
  });

  useEffect(() => {
    const fetchGaleri = async () => {
      try {
        const q = query(collection(db, "galeri"));
        const querySnapshot = await getDocs(q);
        let data = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as GalleryItem[];

        // Sort: by order (asc), then by date (desc) for items without order
        data.sort((a, b) => {
          if (a.order && b.order) return a.order - b.order;
          if (a.order) return -1;
          if (b.order) return 1;
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        });

        // Migration: If no order exists at all or for some, assign them
        if (data.some(item => !item.order)) {
          data.forEach((item, i) => item.order = i + 1);
        }

        setGaleri(data);
        localStorage.setItem("lazisnu_galeri", JSON.stringify(data));
      } catch (error) {
        console.error("Error fetching gallery:", error);
        // Fallback to localStorage
        const saved = localStorage.getItem("lazisnu_galeri");
        if (saved) setGaleri(JSON.parse(saved));
      } finally {
        setIsLoading(false);
      }
    };
    fetchGaleri();
  }, []);

  const handleAdd = () => {
    setEditingId(null);
    setFormData({
      id: Date.now().toString(),
      title: "",
      image: "",
      category: "kegiatan",
      date: new Date().toISOString().split("T")[0],
      type: "image",
      videoUrl: "",
      order: galeri.length + 1,
      likes: 0,
    });
    setIsModalOpen(true);
  };

  const handleEdit = (item: GalleryItem) => {
    setEditingId(item.id);
    setFormData(item);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus foto ini?")) {
      try {
        await deleteDoc(doc(db, "galeri", id));
        setGaleri((prev) => prev.filter((g) => g.id !== id));
        await addActivity(`Menghapus foto dari galeri`);
      } catch (error) {
        console.error("Error deleting gallery item:", error);
        alert("Gagal menghapus foto.");
      }
    }
  };

  const handleSave = async () => {
    if (!formData.title || (!formData.image && !formData.videoUrl)) {
      alert("Judul dan media (gambar/video) wajib diisi!");
      return;
    }

    setIsLoading(true);
    try {
      const { id, ...data } = formData;
      if (editingId) {
        await updateDoc(doc(db, "galeri", editingId), data);
        setGaleri((prev) =>
          prev.map((g) => (g.id === editingId ? { ...formData } : g)),
        );
        await addActivity(`Mengedit foto galeri: ${formData.title}`);
      } else {
        const docRef = await addDoc(collection(db, "galeri"), data);
        setGaleri((prev) => [{ ...formData, id: docRef.id }, ...prev]);
        await addActivity(`Menambah foto baru ke galeri: ${formData.title}`);
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving gallery item:", error);
      alert("Gagal menyimpan data.");
    } finally {
      setIsLoading(false);
    }
  };

  const moveItem = async (id: string, direction: 'up' | 'down') => {
    const index = galeri.findIndex(item => item.id === id);
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === galeri.length - 1)) return;

    const newGaleri = [...galeri];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    [newGaleri[index], newGaleri[swapIndex]] = [newGaleri[swapIndex], newGaleri[index]];
    
    // Update order
    newGaleri.forEach((p, i) => p.order = i + 1);
    setGaleri(newGaleri);

    try {
      const batch = writeBatch(db);
      newGaleri.forEach((p) => {
        batch.update(doc(db, 'galeri', p.id), { order: p.order });
      });
      await batch.commit();
    } catch (error) {
      console.error("Error updating order:", error);
      alert("Gagal mengupdate urutan.");
    }
  };

  const addActivity = async (activity: string) => {
    try {
      await addDoc(collection(db, "activities"), {
        text: activity,
        timestamp: serverTimestamp(),
      });
      // Keeping local for session-based activity list if used elsewhere
      const localActivities = JSON.parse(
        localStorage.getItem("lazisnu_activities") || "[]",
      );
      localActivities.unshift({
        text: activity,
        timestamp: Date.now().toString(),
      });
      localStorage.setItem(
        "lazisnu_activities",
        JSON.stringify(localActivities.slice(0, 20)),
      );
    } catch (error) {
      console.error("Error adding activity:", error);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 800000) { // Limit roughly 800KB for Firestore doc limit
        alert("Ukuran file terlalu besar. Maksimal 800KB.");
        return;
      }
      setIsUploading(true);
      try {
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64data = reader.result as string;
          const type = file.type.startsWith('video') ? 'video' : 'image';
          setFormData({ ...formData, image: base64data, type });
          setIsUploading(false);
        };
        reader.readAsDataURL(file);
      } catch (error) {
        console.error("Error processing gallery file:", error);
        alert("Gagal memproses file.");
        setIsUploading(false);
      }
    }
  };

  const categories = [
    {
      value: "kegiatan",
      label: "Kegiatan",
      color: "bg-blue-100 text-blue-700",
    },
    {
      value: "bantuan",
      label: "Bantuan",
      color: "bg-green-100 text-green-700",
    },
    {
      value: "lazkoin",
      label: "LazKoin",
      color: "bg-amber-100 text-amber-700",
    },
    {
      value: "kesehatan",
      label: "Kesehatan",
      color: "bg-red-100 text-red-700",
    },
    {
      value: "pengurus",
      label: "Pengurus",
      color: "bg-purple-100 text-purple-700",
    },
    { value: "banner", label: "Banner", color: "bg-gray-100 text-gray-700" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Kelola Galeri</h2>
          <p className="text-gray-500 text-sm">
            Upload dan kelola foto-foto kegiatan
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* View Toggle */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-md transition-colors ${viewMode === "grid" ? "bg-white shadow-sm" : "hover:bg-gray-200"}`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-md transition-colors ${viewMode === "list" ? "bg-white shadow-sm" : "hover:bg-gray-200"}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={handleAdd}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-[#146c3b] text-white rounded-xl hover:bg-[#0d4a28] transition-colors disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
            Upload Foto
          </button>
        </div>
      </div>

      {/* Gallery Grid */}
      {isLoading && galeri.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <Loader2 className="w-10 h-10 text-[#146c3b] animate-spin mb-4" />
          <p className="text-gray-500 font-medium">Memuat galeri...</p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {galeri.map((item, index) => {
            const getIcon = () => {
              if (item.type === 'video') return <Upload className="w-8 h-8 text-[#146c3b]" />;
              return <ImageIcon className="w-8 h-8 text-gray-300" />;
            };
            
            const getThumbnail = () => {
              if (item.type === 'image' || (!item.videoUrl && item.image)) return item.image;
              if (item.videoUrl?.includes('youtube.com') || item.videoUrl?.includes('youtu.be')) {
                const ytMatch = item.videoUrl.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
                if (ytMatch) return `https://img.youtube.com/vi/${ytMatch[1]}/0.jpg`;
              }
              return null;
            };

            const thumbnail = getThumbnail();

            return (
              <div
                key={item.id}
                className="group bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-all"
              >
                <div className="relative aspect-square overflow-hidden bg-gray-50 flex items-center justify-center">
                  {thumbnail ? (
                    <img
                      src={thumbnail}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="text-center">
                      {getIcon()}
                      <p className="text-[10px] text-gray-400 mt-2 font-mono uppercase truncate px-2">{item.type}</p>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />
                  <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleEdit(item)}
                      className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => moveItem(item.id, 'up')}
                      disabled={index === 0}
                      className="p-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors disabled:opacity-30"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => moveItem(item.id, 'down')}
                      disabled={index === galeri.length - 1}
                      className="p-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors disabled:opacity-30"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </div>
                  <span
                    className={`absolute bottom-2 left-2 px-2 py-1 rounded-full text-xs font-medium ${categories.find((c) => c.value === item.category)?.color || "bg-gray-100"}`}
                  >
                    {categories.find((c) => c.value === item.category)?.label || item.category}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-medium text-gray-800 truncate">
                    {item.title}
                  </h3>
                  <p className="text-gray-500 text-sm mt-1">
                  {(() => {
                    try {
                      const d = item.date;
                      let date: Date;
                      if (d && typeof d === 'object' && (d as any).toDate) {
                        date = (d as any).toDate();
                      } else {
                        date = new Date(d);
                      }
                      return isNaN(date.getTime()) ? '-' : date.toLocaleDateString("id-ID");
                    } catch (e) {
                      return '-';
                    }
                  })()}
                </p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          {galeri.map((item, index) => {
            const getThumbnail = () => {
              if (item.type === 'image' || (!item.videoUrl && item.image)) return item.image;
              if (item.videoUrl?.includes('youtube.com') || item.videoUrl?.includes('youtu.be')) {
                const ytMatch = item.videoUrl.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
                if (ytMatch) return `https://img.youtube.com/vi/${ytMatch[1]}/0.jpg`;
              }
              return null;
            };

            const thumbnail = getThumbnail();

            return (
              <div
                key={item.id}
                className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-4"
              >
                <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-gray-50 flex items-center justify-center">
                  {thumbnail ? (
                    <img
                      src={thumbnail}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Upload className="w-6 h-6 text-gray-300" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <span
                    className={`inline-block px-2 py-1 rounded-full text-xs font-medium mb-1 ${categories.find((c) => c.value === item.category)?.color || "bg-gray-100"}`}
                  >
                    {categories.find((c) => c.value === item.category)?.label || item.category}
                  </span>
                  <h3 className="font-medium text-gray-800">{item.title}</h3>
                  <p className="text-gray-500 text-sm">
                    {(() => {
                      try {
                        const d = item.date;
                        let date: Date;
                        if (d && typeof d === 'object' && (d as any).toDate) {
                          date = (d as any).toDate();
                        } else {
                          date = new Date(d);
                        }
                        return isNaN(date.getTime()) ? '-' : date.toLocaleDateString("id-ID");
                      } catch (e) {
                        return '-';
                      }
                    })()}
                  </p>
                </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => moveItem(item.id, 'up')}
                      disabled={index === 0}
                      className="p-2 hover:bg-gray-100 rounded-lg disabled:opacity-30"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => moveItem(item.id, 'down')}
                      disabled={index === galeri.length - 1}
                      className="p-2 hover:bg-gray-100 rounded-lg disabled:opacity-30"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleEdit(item)}
                    className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {galeri.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <ImageIcon className="w-12 h-12 mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">Belum ada foto di galeri</p>
          <button
            onClick={handleAdd}
            className="mt-3 text-[#146c3b] font-medium hover:underline"
          >
            Upload foto pertama
          </button>
        </div>
      )}

      {/* Upload Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-800">
                {editingId ? "Edit Foto Galeri" : "Upload Foto Baru"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Judul Foto/Video *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    placeholder="Masukkan judul foto/video"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                  />
                </div>

                {/* Media Type Selection */}
                <div className="flex gap-2 p-1 bg-gray-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'image' })}
                    className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                      formData.type === 'image' ? 'bg-white shadow-sm text-[#146c3b]' : 'text-gray-500'
                    }`}
                  >
                    Foto
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'video' })}
                    className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                      formData.type === 'video' ? 'bg-white shadow-sm text-[#146c3b]' : 'text-gray-500'
                    }`}
                  >
                    Video
                  </button>
                </div>

                {/* Local Upload vs External Link for Videos */}
                {formData.type === 'video' && (
                  <div className="space-y-3 p-4 bg-[#146c3b]/5 rounded-xl border border-[#146c3b]/10">
                    <div className="flex items-center justify-between text-xs font-bold text-[#146c3b]">
                      <span>SUMBER VIDEO</span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, videoUrl: '' })}
                          className={`px-2 py-0.5 rounded ${!formData.videoUrl ? 'bg-[#146c3b] text-white' : 'bg-gray-200 text-gray-500'}`}
                        >
                          Upload
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, videoUrl: 'https://', image: '' })}
                          className={`px-2 py-0.5 rounded ${formData.videoUrl ? 'bg-[#146c3b] text-white' : 'bg-gray-200 text-gray-500'}`}
                        >
                          Link (IG/TikTok/YT)
                        </button>
                      </div>
                    </div>

                    {formData.videoUrl !== undefined && formData.videoUrl !== '' ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={formData.videoUrl}
                          onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                          placeholder="Paste link YouTube, TikTok, atau Instagram"
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:border-[#146c3b] outline-none"
                        />
                        <p className="text-[10px] text-gray-500">
                          Gunakan link ini untuk video berdurasi panjang agar tidak membebani database.
                        </p>
                      </div>
                    ) : (
                      <div className="relative border-2 border-dashed border-gray-300 rounded-xl p-4 text-center hover:border-[#146c3b] transition-colors bg-white">
                        {isUploading ? (
                          <div className="py-4 text-center">
                            <Loader2 className="w-8 h-8 mx-auto text-[#146c3b] animate-spin mb-2" />
                            <p className="text-xs text-[#146c3b] font-medium">Uploading...</p>
                          </div>
                        ) : formData.image ? (
                          <div className="relative inline-block">
                             <video 
                              src={formData.image} 
                              className="max-h-32 mx-auto rounded-lg" 
                              muted
                            />
                            <button
                              onClick={() => setFormData({ ...formData, image: "" })}
                              className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full shadow-lg"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <label className="cursor-pointer block py-4">
                            <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                            <p className="text-xs text-gray-500">Pilih file video (Maks 800KB)</p>
                            <input
                              type="file"
                              accept="video/*"
                              onChange={handleImageUpload}
                              className="hidden"
                            />
                          </label>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Image Upload Area for 'image' type */}
                {formData.type === 'image' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Gambar *
                    </label>
                    <div className="relative border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-[#146c3b] transition-colors">
                      {isUploading ? (
                        <div className="py-8">
                          <Loader2 className="w-12 h-12 mx-auto text-[#146c3b] animate-spin mb-3" />
                          <p className="text-[#146c3b] font-medium">Uploading...</p>
                        </div>
                      ) : formData.image ? (
                        <div className="relative">
                          <img
                            src={formData.image}
                            alt="Preview"
                            className="max-h-48 mx-auto rounded-lg"
                          />
                          <button
                            onClick={() => setFormData({ ...formData, image: "" })}
                            className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <Upload className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                          <p className="text-gray-500 mb-2">
                            Klik atau drag & drop foto di sini
                          </p>
                          <p className="text-gray-400 text-sm">Maksimal 800KB</p>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={isUploading}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                      />
                    </div>
                  </div>
                )}

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Kategori
                </label>
                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tanggal
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                />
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
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : (editingId ? <Save className="w-4 h-4" /> : <Upload className="w-4 h-4" />)}
                {editingId ? 'Simpan' : 'Upload'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GaleriManager;
