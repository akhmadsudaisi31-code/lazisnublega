import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Calendar, 
  Image, 
  Users, 
  CreditCard, 
  Settings, 
  LogOut,
  Menu,
  X,
  ChevronRight,
  Truck,
  Gift
} from 'lucide-react';
import Dashboard from './Dashboard';
import KegiatanManager from './KegiatanManager';
import GaleriManager from './GaleriManager';
import PengurusManager from './PengurusManager';
import RekeningManager from './RekeningManager';
import KontenManager from './KontenManager';
import PickupManager from './PickupManager';
import ProgramManager from './ProgramManager';
import { auth } from '../firebase';
import type { User as FirebaseUser } from 'firebase/auth';

interface AdminPanelProps {
  onLogout: () => void;
}

const AdminPanel = ({ onLogout }: AdminPanelProps) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [user, setUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'kegiatan', label: 'Kelola Kegiatan', icon: Calendar },
    { id: 'galeri', label: 'Kelola Galeri', icon: Image },
    { id: 'pengurus', label: 'Kelola Pengurus', icon: Users },
    { id: 'rekening', label: 'Kelola Rekening', icon: CreditCard },
    { id: 'program', label: 'Kelola Program', icon: Gift },
    { id: 'pickup', label: 'Jemput LazKoin', icon: Truck },
    { id: 'konten', label: 'Kelola Konten', icon: Settings },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard onTabChange={setActiveTab} />;
      case 'kegiatan':
        return <KegiatanManager />;
      case 'galeri':
        return <GaleriManager />;
      case 'pengurus':
        return <PengurusManager />;
      case 'rekening':
        return <RekeningManager />;
      case 'program':
        return <ProgramManager />;
      case 'pickup':
        return <PickupManager />;
      case 'konten':
        return <KontenManager />;
      default:
        return <Dashboard />;
    }
  };

  // Check for new pickup requests
  const [newPickups, setNewPickups] = useState(0);
  useEffect(() => {
    const checkNewPickups = () => {
      const saved = localStorage.getItem('lazisnu_pickups');
      if (saved) {
        const pickups = JSON.parse(saved);
        const pending = pickups.filter((p: any) => p.status === 'pending').length;
        setNewPickups(pending);
      }
    };
    checkNewPickups();
    const interval = setInterval(checkNewPickups, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <aside 
        className={`fixed lg:static inset-y-0 left-0 z-50 bg-gradient-to-b from-[#146c3b] to-[#0d4a28] text-white transition-all duration-300 ${
          isSidebarOpen ? 'w-64 translate-x-0' : '-translate-x-full w-64 lg:w-20 lg:translate-x-0'
        }`}
      >
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="p-6 border-b border-white/10">
            <div className={`flex items-center gap-3 ${!isSidebarOpen ? 'lg:hidden' : ''}`}>
              <div className="w-10 h-10 rounded-xl bg-[#eab308] flex items-center justify-center">
                <span className="text-[#146c3b] font-bold text-lg">A</span>
              </div>
              <div>
                <h1 className="font-bold text-lg">Admin Panel</h1>
                <p className="text-xs text-white/70">LAZISNU Blega</p>
              </div>
            </div>
            <div className={`hidden ${!isSidebarOpen ? 'lg:flex' : ''} justify-center`}>
              <div className="w-10 h-10 rounded-xl bg-[#eab308] flex items-center justify-center">
                <span className="text-[#146c3b] font-bold text-lg">A</span>
              </div>
            </div>
          </div>

          {/* Menu */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 relative ${
                  activeTab === item.id
                    ? 'bg-[#eab308] text-[#146c3b] font-medium'
                    : 'hover:bg-white/10 text-white/90'
                }`}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                <span className={`${!isSidebarOpen ? 'lg:hidden' : ''}`}>{item.label}</span>
                {item.id === 'pickup' && newPickups > 0 && (
                  <span className={`absolute ${isSidebarOpen ? 'right-3' : 'right-1'} top-1/2 -translate-y-1/2 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center`}>
                    {newPickups}
                  </span>
                )}
                {activeTab === item.id && isSidebarOpen && (
                  <ChevronRight className="w-4 h-4 ml-auto" />
                )}
              </button>
            ))}
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-white/10">
            <button
              onClick={onLogout}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-500/20 text-red-300 transition-all duration-300 ${
                !isSidebarOpen ? 'lg:justify-center' : ''
              }`}
            >
              <LogOut className="w-5 h-5 flex-shrink-0" />
              <span className={`${!isSidebarOpen ? 'lg:hidden' : ''}`}>Keluar</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
              >
                <Menu className="w-6 h-6 text-gray-600" />
              </button>
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="hidden lg:flex p-2 rounded-lg hover:bg-gray-100"
              >
                {isSidebarOpen ? (
                  <X className="w-5 h-5 text-gray-600" />
                ) : (
                  <Menu className="w-5 h-5 text-gray-600" />
                )}
              </button>
              <h2 className="text-xl font-bold text-[#146c3b]">
                {menuItems.find(item => item.id === activeTab)?.label}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              {newPickups > 0 && (
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-red-50 text-red-600 rounded-full text-sm">
                  <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  {newPickups} pengajuan baru
                </div>
              )}
              <div className="flex items-center gap-3 pl-3 border-l border-gray-200">
                <div className="w-10 h-10 rounded-full bg-[#146c3b] flex items-center justify-center">
                  <span className="text-white font-bold">
                    {user?.email?.charAt(0).toUpperCase() || 'A'}
                  </span>
                </div>
                <div className="hidden sm:block">
                  <p className="font-medium text-gray-800">Admin</p>
                  <p className="text-xs text-gray-500">{user?.email || 'lazisnu@gmail.com'}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          {renderContent()}
        </main>
      </div>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default AdminPanel;
