import React, { useState } from 'react';
import { auth, db } from '../lib/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { motion } from 'motion/react';
import { LogIn, Mail, Lock, User as UserIcon, Chrome } from 'lucide-react';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const { user } = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(user, { displayName: name });
        // Initial profile
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          displayName: name,
          email: user.email,
          createdAt: new Date().toISOString()
        });
      }
      window.location.href = '/';
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const { user } = await signInWithPopup(auth, provider);
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        displayName: user.displayName,
        email: user.email,
        photoURL: user.photoURL,
        createdAt: new Date().toISOString()
      }, { merge: true });
      window.location.href = '/';
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-slate-900 text-white selection:bg-emerald-500 selection:text-white">
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-[3rem] p-10 text-slate-800 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute -top-16 -right-16 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl"></div>
        
        <div className="flex flex-col items-center mb-10 relative z-10">
          <div className="bg-emerald-600 w-20 h-20 rounded-[2rem] flex items-center justify-center text-white mb-6 shadow-xl shadow-emerald-100 rotate-3 transition-transform hover:rotate-0">
             <span className="text-3xl font-black italic">JS</span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic">JAGA SEHAT</h1>
          <p className="text-slate-400 mt-2 font-bold uppercase tracking-[0.2em] text-[10px]">{isLogin ? 'Selamat Datang Kembali' : 'Bergabunglah Bersama Kami'}</p>
        </div>

        <form onSubmit={handleAuth} className="space-y-5 relative z-10">
          {!isLogin && (
            <div className="relative">
              <UserIcon className="absolute left-5 top-5 text-slate-300" size={20} />
              <input
                type="text"
                placeholder="Nama Lengkap"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-14 pr-6 py-5 bg-slate-50 border-2 border-transparent rounded-[1.5rem] focus:bg-white focus:border-emerald-500 outline-none transition-all font-black text-slate-800 placeholder:text-slate-300"
                required={!isLogin}
              />
            </div>
          )}
          <div className="relative">
            <Mail className="absolute left-5 top-5 text-slate-300" size={20} />
            <input
              type="email"
              placeholder="Email Anda"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-14 pr-6 py-5 bg-slate-50 border-2 border-transparent rounded-[1.5rem] focus:bg-white focus:border-emerald-500 outline-none transition-all font-black text-slate-800 placeholder:text-slate-300"
              required
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-5 top-5 text-slate-300" size={20} />
            <input
              type="password"
              placeholder="Kata Sandi"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-14 pr-6 py-5 bg-slate-50 border-2 border-transparent rounded-[1.5rem] focus:bg-white focus:border-emerald-500 outline-none transition-all font-black text-slate-800 placeholder:text-slate-300"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 text-white py-5 rounded-[1.5rem] font-black text-sm uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100 disabled:opacity-50 active:scale-95"
          >
            {loading ? 'Memproses...' : (isLogin ? 'Masuk Sekarang' : 'Daftar Akun')}
          </button>
        </form>

        <div className="mt-8 flex items-center gap-4 text-slate-200">
          <div className="h-px flex-1 bg-slate-100"></div>
          <span className="text-[10px] font-black uppercase tracking-widest">Atau</span>
          <div className="h-px flex-1 bg-slate-100"></div>
        </div>

        <button
          onClick={handleGoogleAuth}
          className="w-full mt-8 flex items-center justify-center gap-3 py-5 border-2 border-slate-100 rounded-[1.5rem] font-black text-xs uppercase tracking-widest hover:bg-slate-50 transition-all text-slate-500"
        >
          <Chrome size={20} className="text-emerald-600" />
          Lanjutkan dengan Google
        </button>

        {error && (
          <p className="mt-6 text-red-500 text-center text-[10px] font-black uppercase tracking-widest">{error}</p>
        )}

        <p className="mt-10 text-center text-slate-400 font-bold text-xs">
          {isLogin ? 'Belum bergabung?' : 'Sudah terdaftar?'}
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="ml-2 text-emerald-600 font-black uppercase tracking-widest border-b-2 border-emerald-100"
          >
            {isLogin ? 'Daftar' : 'Masuk'}
          </button>
        </p>
      </motion.div>
    </div>
  );
}
