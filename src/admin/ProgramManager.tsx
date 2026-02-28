import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Save, ArrowUp, ArrowDown, Image as ImageIcon, Loader2, Upload, Grid, List } from 'lucide-react';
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

export type BlockType = 'list' | 'grid' | 'featured' | 'text';

export interface ContentBlock {
  id: string;
  type: BlockType;
  title: string;
  content: any; // Context-dependent data
}

interface Program {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  videoUrl?: string;
  color: string;
  order: number;
  type: 'lazkoin' | 'care' | 'bantuan';
  contentBlocks?: ContentBlock[];
}

const ProgramManager = () => {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Program>({
    id: '',
    title: '',
    subtitle: '',
    description: '',
    image: '',
    videoUrl: '',
    color: 'from-[#146c3b] to-[#0d4a28]',
    order: 0,
    type: 'lazkoin',
    contentBlocks: []
  });

  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        const q = query(collection(db, 'programs'), orderBy('order', 'asc'));
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Program[];
        setPrograms(data);
      } catch (error) {
        console.error("Error fetching programs:", error);
        // Fallback to localStorage
        const saved = localStorage.getItem('lazisnu_programs');
        if (saved) setPrograms(JSON.parse(saved));
      } finally {
        setIsLoading(false);
      }
    };
    fetchPrograms();
  }, []);

  const handleAdd = () => {
    setEditingId(null);
    setFormData({
      id: '',
      title: '',
      subtitle: '',
      description: '',
      image: '',
      videoUrl: '',
      color: 'from-[#146c3b] to-[#0d4a28]',
      order: programs.length + 1,
      type: 'lazkoin',
      contentBlocks: []
    });
    setIsModalOpen(true);
  };

  const handleEdit = (item: Program) => {
    setEditingId(item.id);
    setFormData(item);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus program ini?')) {
      try {
        await deleteDoc(doc(db, 'programs', id));
        setPrograms(prev => prev.filter(p => p.id !== id));
        await addActivity(`Menghapus program: ${programs.find(p => p.id === id)?.title}`);
      } catch (error) {
        console.error("Error deleting program:", error);
        alert('Gagal menghapus program.');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const { id, ...data } = formData;
      if (editingId) {
        await updateDoc(doc(db, 'programs', editingId), data as any);
        setPrograms(prev => prev.map(p => p.id === editingId ? { ...formData } : p));
        await addActivity(`Mengupdate program: ${formData.title}`);
      } else {
        const docRef = await addDoc(collection(db, 'programs'), data as any);
        setPrograms(prev => [...prev, { ...formData, id: docRef.id }].sort((a,b) => a.order - b.order));
        await addActivity(`Menambah program: ${formData.title}`);
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving program:", error);
      alert('Gagal menyimpan program.');
    } finally {
      setIsLoading(false);
    }
  };

  const moveProgram = async (id: string, direction: 'up' | 'down') => {
    const index = programs.findIndex(p => p.id === id);
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === programs.length - 1)) return;

    const newPrograms = [...programs];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    [newPrograms[index], newPrograms[swapIndex]] = [newPrograms[swapIndex], newPrograms[index]];
    
    // Update order
    newPrograms.forEach((p, i) => p.order = i + 1);
    setPrograms(newPrograms);

    try {
      const batch = writeBatch(db);
      newPrograms.forEach((p) => {
        batch.update(doc(db, 'programs', p.id), { order: p.order });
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


  const addBlock = (type: BlockType) => {
    const newBlock: ContentBlock = {
      id: Date.now().toString(),
      type,
      title: type === 'list' ? 'Manfaat Dana' : type === 'grid' ? 'Pilar Program' : 'Detail Penyaluran',
      content: type === 'list' ? [''] : type === 'grid' ? [{ name: '', desc: '' }] : { event: '', recipients: '', assistance: [''], quote: '' }
    };
    setFormData({ ...formData, contentBlocks: [...(formData.contentBlocks || []), newBlock] });
  };

  const removeBlock = (id: string) => {
    setFormData({ ...formData, contentBlocks: formData.contentBlocks?.filter(b => b.id !== id) });
  };

  const updateBlock = (id: string, updates: Partial<ContentBlock>) => {
    setFormData({
      ...formData,
      contentBlocks: formData.contentBlocks?.map(b => b.id === id ? { ...b, ...updates } : b)
    });
  };

  const moveBlock = (index: number, direction: 'up' | 'down') => {
    if (!formData.contentBlocks) return;
    const newBlocks = [...formData.contentBlocks];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= newBlocks.length) return;
    [newBlocks[index], newBlocks[swapIndex]] = [newBlocks[swapIndex], newBlocks[index]];
    setFormData({ ...formData, contentBlocks: newBlocks });
  };

  const updateListBlock = (blockId: string, itemIndex: number, value: string) => {
    const block = formData.contentBlocks?.find(b => b.id === blockId);
    if (!block) return;
    const newContent = [...block.content];
    newContent[itemIndex] = value;
    updateBlock(blockId, { content: newContent });
  };

  const addListItem = (blockId: string) => {
    const block = formData.contentBlocks?.find(b => b.id === blockId);
    if (!block) return;
    updateBlock(blockId, { content: [...block.content, ''] });
  };

  const removeListItem = (blockId: string, itemIndex: number) => {
    const block = formData.contentBlocks?.find(b => b.id === blockId);
    if (!block) return;
    updateBlock(blockId, { content: block.content.filter((_: any, i: number) => i !== itemIndex) });
  };

  const updateGridBlock = (blockId: string, itemIndex: number, field: 'name' | 'desc', value: string) => {
    const block = formData.contentBlocks?.find(b => b.id === blockId);
    if (!block) return;
    const newContent = [...block.content];
    newContent[itemIndex] = { ...newContent[itemIndex], [field]: value };
    updateBlock(blockId, { content: newContent });
  };

  const addGridItem = (blockId: string) => {
    const block = formData.contentBlocks?.find(b => b.id === blockId);
    if (!block) return;
    updateBlock(blockId, { content: [...block.content, { name: '', desc: '' }] });
  };

  const removeGridItem = (blockId: string, itemIndex: number) => {
    const block = formData.contentBlocks?.find(b => b.id === blockId);
    if (!block) return;
    updateBlock(blockId, { content: block.content.filter((_: any, i: number) => i !== itemIndex) });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Kelola Program</h2>
          <p className="text-gray-500 text-sm">Atur program unggulan LAZISNU</p>
        </div>
        <button
          onClick={handleAdd}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 bg-[#146c3b] text-white rounded-xl hover:bg-[#0d4a28] transition-colors disabled:opacity-50"
        >
          {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
          Tambah Program
        </button>
      </div>

      {/* Programs List */}
      <div className="space-y-4">
        {isLoading && programs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 bg-white rounded-xl border border-gray-100">
            <Loader2 className="w-10 h-10 text-[#146c3b] animate-spin mb-4" />
            <p className="text-gray-500">Memuat data program...</p>
          </div>
        ) : (
          programs.sort((a, b) => a.order - b.order).map((program, index) => (
            <div key={program.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-start gap-4">
                <div className="w-24 h-24 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                  <img src={program.image} alt={program.title} className="w-full h-full object-cover" />
                </div>
                
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-bold text-gray-800 text-lg">{program.title}</h3>
                      <p className="text-sm text-gray-500">{program.subtitle}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => moveProgram(program.id, 'up')}
                        disabled={index === 0}
                        className="p-2 hover:bg-gray-100 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Naikkan urutan"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => moveProgram(program.id, 'down')}
                        disabled={index === programs.length - 1}
                        className="p-2 hover:bg-gray-100 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Turunkan urutan"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEdit(program)}
                        className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(program.id)}
                        className="p-2 hover:bg-red-50 text-red-600 rounded-lg"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm mb-3">{program.description}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {!isLoading && programs.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <ImageIcon className="w-12 h-12 mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">Belum ada data program</p>
          <button
            onClick={handleAdd}
            className="mt-3 text-[#146c3b] font-medium hover:underline"
          >
            Tambah program pertama
          </button>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-800">
                {editingId ? 'Edit Program' : 'Tambah Program Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)}>
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Judul Program</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Subtitle</label>
                  <input
                    type="text"
                    value={formData.subtitle}
                    onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Deskripsi</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none resize-none"
                  required
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <ImageIcon className="w-4 h-4 inline mr-1" />
                    URL Gambar
                  </label>
                  <div className="relative group">
                    <input
                      type="text"
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      placeholder="URL Gambar atau Upload"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                      required
                    />
                    <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        id="image-upload"
                      />
                      <label
                        htmlFor="image-upload"
                        className={`p-2 bg-gray-100 rounded-lg hover:bg-gray-200 cursor-pointer flex items-center gap-1 text-xs font-medium text-gray-600 transition-colors ${isUploading ? 'opacity-50' : ''}`}
                      >
                        {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                        Upload
                      </label>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Warna Gradient</label>
                  <select
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 outline-none"
                  >
                    <option value="from-[#146c3b] to-[#0d4a28]">Hijau</option>
                    <option value="from-[#eab308] to-[#ca8a04]">Emas</option>
                  </select>
                </div>
              </div>

              {/* Video URL Toggle & Input */}
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-bold text-[#146c3b]">Link Video (Optional)</label>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, videoUrl: formData.videoUrl !== undefined && formData.videoUrl !== null ? '' : '' })}
                    className={`text-[10px] px-2 py-1 rounded font-bold transition-colors ${formData.videoUrl !== undefined && formData.videoUrl !== null ? 'bg-[#146c3b] text-white' : 'bg-gray-200 text-gray-500'}`}
                  >
                    {formData.videoUrl !== undefined && formData.videoUrl !== null ? 'AKTIF' : 'NONAKTIF'}
                  </button>
                </div>
                
                {(formData.videoUrl !== undefined && formData.videoUrl !== null) && (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={formData.videoUrl || ''}
                      onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                      placeholder="Paste link YouTube, TikTok, atau Instagram"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-[#146c3b] outline-none text-sm"
                    />
                    <p className="text-[10px] text-gray-500 px-1">
                      Mendukung YouTube, TikTok, dan Instagram Reels. Format ini lebih ringan daripada upload video langsung.
                    </p>
                  </div>
                )}
              </div>

              {/* Modular Content Builder */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-[#146c3b] flex items-center gap-2">
                    <Grid className="w-5 h-5" />
                    Konten Modular (Masa Depan)
                  </h4>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => addBlock('list')}
                      className="text-xs px-3 py-1 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100"
                    >
                      + List
                    </button>
                    <button
                      type="button"
                      onClick={() => addBlock('grid')}
                      className="text-xs px-3 py-1 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100"
                    >
                      + Grid
                    </button>
                    <button
                      type="button"
                      onClick={() => addBlock('featured')}
                      className="text-xs px-3 py-1 bg-amber-50 text-amber-600 rounded-lg hover:bg-amber-100"
                    >
                      + Info Box
                    </button>
                  </div>
                </div>

                <div className="space-y-6">
                  {formData.contentBlocks?.map((block, bIndex) => (
                    <div key={block.id} className="relative p-4 rounded-xl bg-gray-50 border border-gray-200 group">
                      {/* Block Controls */}
                      <div className="absolute -right-2 top-2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => moveBlock(bIndex, 'up')}
                          disabled={bIndex === 0}
                          className="p-1.5 bg-white border border-gray-200 rounded-md shadow-sm disabled:opacity-30"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveBlock(bIndex, 'down')}
                          disabled={bIndex === (formData.contentBlocks?.length || 0) - 1}
                          className="p-1.5 bg-white border border-gray-200 rounded-md shadow-sm disabled:opacity-30"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeBlock(block.id)}
                          className="p-1.5 bg-white border border-red-200 text-red-500 rounded-md shadow-sm"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Block Header */}
                      <div className="flex items-center gap-3 mb-4">
                        <div className={`p-2 rounded-lg ${
                          block.type === 'list' ? 'bg-blue-100 text-blue-600' :
                          block.type === 'grid' ? 'bg-purple-100 text-purple-600' :
                          'bg-amber-100 text-amber-600'
                        }`}>
                          {block.type === 'list' ? <List className="w-4 h-4" /> :
                           block.type === 'grid' ? <Grid className="w-4 h-4" /> :
                           <ImageIcon className="w-4 h-4" />}
                        </div>
                        <input
                          type="text"
                          value={block.title}
                          onChange={(e) => updateBlock(block.id, { title: e.target.value })}
                          placeholder="Judul Bagian (misal: Manfaat Dana)"
                          className="flex-1 bg-transparent font-bold text-gray-800 outline-none border-b border-transparent focus:border-[#146c3b]"
                        />
                      </div>

                      {/* Block Content Inputs */}
                      {block.type === 'list' && (
                        <div className="space-y-2">
                          {block.content.map((item: string, iIndex: number) => (
                            <div key={iIndex} className="flex gap-2">
                              <input
                                type="text"
                                value={item}
                                onChange={(e) => updateListBlock(block.id, iIndex, e.target.value)}
                                className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#146c3b]"
                                placeholder={`Item ${iIndex + 1}`}
                              />
                              <button
                                type="button"
                                onClick={() => removeListItem(block.id, iIndex)}
                                className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => addListItem(block.id)}
                            className="text-xs text-[#146c3b] font-medium hover:underline flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" /> Tambah Item
                          </button>
                        </div>
                      )}

                      {block.type === 'grid' && (
                        <div className="grid sm:grid-cols-2 gap-3">
                          {block.content.map((item: any, iIndex: number) => (
                            <div key={iIndex} className="p-3 bg-white rounded-lg border border-gray-100 relative group/item">
                              <button
                                type="button"
                                onClick={() => removeGridItem(block.id, iIndex)}
                                className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover/item:opacity-100 transition-opacity"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                              <input
                                type="text"
                                value={item.name}
                                onChange={(e) => updateGridBlock(block.id, iIndex, 'name', e.target.value)}
                                className="w-full font-bold text-[#146c3b] text-sm mb-1 outline-none border-b border-transparent focus:border-[#146c3b]"
                                placeholder="Nama (Misal: NU Care Sehat)"
                              />
                              <textarea
                                value={item.desc}
                                onChange={(e) => updateGridBlock(block.id, iIndex, 'desc', e.target.value)}
                                className="w-full text-xs text-gray-600 outline-none border-none bg-transparent resize-none"
                                placeholder="Deskripsi singkat..."
                                rows={2}
                              />
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => addGridItem(block.id)}
                            className="p-3 border-2 border-dashed border-gray-200 rounded-lg text-gray-400 hover:border-[#146c3b] hover:text-[#146c3b] transition-all flex flex-col items-center justify-center gap-1"
                          >
                            <Plus className="w-4 h-4" />
                            <span className="text-[10px] font-bold">TAMBAH ITEM</span>
                          </button>
                        </div>
                      )}

                      {block.type === 'featured' && (
                        <div className="bg-white p-4 rounded-lg space-y-3 border border-gray-100">
                          <div className="grid grid-cols-2 gap-3">
                            <input
                              type="text"
                              value={block.content.event}
                              onChange={(e) => updateBlock(block.id, { content: { ...block.content, event: e.target.value } })}
                              placeholder="Nama Event/Kegiatan"
                              className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:border-[#146c3b]"
                            />
                            <input
                              type="text"
                              value={block.content.recipients}
                              onChange={(e) => updateBlock(block.id, { content: { ...block.content, recipients: e.target.value } })}
                              placeholder="Penerima Manfaat"
                              className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:border-[#146c3b]"
                            />
                          </div>
                          <textarea
                            value={block.content.quote}
                            onChange={(e) => updateBlock(block.id, { content: { ...block.content, quote: e.target.value } })}
                            placeholder="Kutipan/Pesan (Optional)"
                            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:border-[#146c3b] resize-none"
                            rows={2}
                          />
                        </div>
                      )}
                    </div>
                  ))}

                  {(!formData.contentBlocks || formData.contentBlocks.length === 0) && (
                    <div className="text-center py-8 border-2 border-dashed border-gray-200 rounded-2xl">
                      <p className="text-gray-400 text-sm mb-2">Belum ada konten tambahan untuk program ini.</p>
                      <p className="text-gray-400 text-[10px]">Klik tombol di atas untuk menambah List, Grid, atau Info Box.</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isLoading || isUploading}
                  className="flex-1 px-4 py-3 bg-[#146c3b] text-white rounded-xl hover:bg-[#0d4a28] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {editingId ? 'Simpan Perubahan' : 'Tambah Program'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProgramManager;
