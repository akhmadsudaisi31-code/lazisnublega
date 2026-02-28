import { useState, useEffect } from 'react';
import Navigation from './sections/Navigation';
import Hero from './sections/Hero';
import About from './sections/About';
import Programs from './sections/Programs';
import Structure from './sections/Structure';
import Gallery from './sections/Gallery';
import JemputLazKoin from './sections/JemputLazKoin';
import Donation from './sections/Donation';
import Footer from './sections/Footer';
import Login from './admin/Login';
import AdminPanel from './admin/AdminPanel';
import { auth } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import './App.css';

function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in as admin via Firebase
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsAdmin(true);
      } else {
        setIsAdmin(false);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogin = () => {
    setIsAdmin(true);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setIsAdmin(false);
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  // Check if current path is admin panel (hidden URL)
  const isAdminPath = window.location.pathname.includes('admin-panel-lazisnu-blega');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#146c3b] to-[#0d4a28] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  // Admin Panel Route (Hidden URL)
  if (isAdminPath) {
    return isAdmin ? <AdminPanel onLogout={handleLogout} /> : <Login onLogin={handleLogin} />;
  }

  // Main Website
  return (
    <div className="min-h-screen bg-[#f8faf8]">
      <Navigation />
      <main>
        <Hero />
        <About />
        <Programs />
        <JemputLazKoin />
        <Donation />
        <Structure />
        <Gallery />
      </main>
      <Footer />
    </div>
  );
}

export default App;
