import { useState } from 'react';
import { Eye, EyeOff, Lock, User, Shield } from 'lucide-react';
import { auth } from '../firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';

interface LoginProps {
  onLogin: () => void;
}

const Login = ({ onLogin }: LoginProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      onLogin();
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('Email atau password salah!');
      } else if (err.code === 'auth/invalid-email') {
        setError('Format email tidak valid!');
      } else {
        setError('Gagal masuk. Pastikan akun sudah terdaftar di Firebase Console.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#146c3b] via-[#0d4a28] to-[#146c3b] flex items-center justify-center p-4">
      {/* Islamic Pattern Overlay */}
      <div className="absolute inset-0 islamic-pattern opacity-10" />
      
      {/* Decorative Elements */}
      <div className="absolute top-20 left-20 w-32 h-32 border-2 border-[#eab308]/20 rounded-full animate-pulse" />
      <div className="absolute bottom-20 right-20 w-24 h-24 border-2 border-[#eab308]/20 rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/3 right-1/4 w-16 h-16 border border-[#eab308]/15 rotate-45 animate-float" />

      {/* Login Card */}
      <div className="relative w-full max-w-md">
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#146c3b] to-[#0d4a28] p-8 text-center relative">
            <div className="absolute inset-0 islamic-pattern opacity-10" />
            <div className="relative z-10">
              <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-[#eab308] flex items-center justify-center">
                <Shield className="w-10 h-10 text-[#146c3b]" />
              </div>
              <h1 className="text-2xl font-bold text-white mb-1">Admin Panel</h1>
              <p className="text-white/80 text-sm">LAZISNU Ranting Blega</p>
            </div>
          </div>

          {/* Form */}
          <div className="p-8">
            {error && (
              <div className="mb-4 p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center text-red-500 font-bold text-xs">!</span>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Admin
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="w-5 h-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-300 focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 transition-all duration-300 outline-none"
                    placeholder="nama@email.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="w-5 h-5 text-gray-400" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12 pr-12 py-3 rounded-xl border border-gray-300 focus:border-[#146c3b] focus:ring-2 focus:ring-[#146c3b]/20 transition-all duration-300 outline-none"
                    placeholder="Masukkan password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5 text-gray-400 hover:text-gray-600" />
                    ) : (
                      <Eye className="w-5 h-5 text-gray-400 hover:text-gray-600" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#146c3b] to-[#0d4a28] text-white font-medium hover:shadow-lg hover:shadow-[#146c3b]/30 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Masuk...
                  </>
                ) : (
                  'Masuk'
                )}
              </button>
            </form>

            {/* Hint */}
            <div className="mt-6 p-4 rounded-xl bg-amber-50 border border-amber-200">
              <p className="text-xs text-amber-700 text-center leading-relaxed">
                <span className="font-medium">Penting:</span> Gunakan email & password yang telah didaftarkan di <span className="font-bold">Firebase Authentication Console</span>.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-white/60 text-sm mt-6">
          © {new Date().getFullYear()} LAZISNU Ranting Blega
        </p>
      </div>
    </div>
  );
};

export default Login;
