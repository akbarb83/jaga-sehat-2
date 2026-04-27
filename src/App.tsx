/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { StrictMode, useEffect, useState, createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, db } from './lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Activity, User as UserIcon, PlusCircle, Users, Utensils, GlassWater, Dumbbell, Home } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Pages
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import RecordActivity from './pages/RecordActivity';
import Social from './pages/Social';
import AuthPage from './pages/Auth';
import Programs from './pages/Programs';

// Auth Context
interface AuthContextType {
  user: User | null;
  loading: boolean;
  profile: any | null;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({ user: null, loading: true, profile: null, refreshProfile: async () => {} });
export const useAuth = () => useContext(AuthContext);

function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (uid: string) => {
    try {
      const docSnap = await getDoc(doc(db, 'users', uid));
      if (docSnap.exists()) {
        setProfile(docSnap.data());
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        await fetchProfile(user.uid);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const refreshProfile = async () => {
    if (user) await fetchProfile(user.uid);
  };

  return (
    <AuthContext.Provider value={{ user, loading, profile, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen bg-teal-50">Memuat...</div>;
  return user ? <>{children}</> : <Navigate to="/auth" />;
}

function Navigation() {
  const location = useLocation();
  const navItems = [
    { path: '/', icon: Home, label: 'Beranda' },
    { path: '/social', icon: Users, label: 'Sosial' },
    { path: '/record', icon: PlusCircle, label: 'Catat', primary: true },
    { path: '/profile', icon: UserIcon, label: 'Profil' },
    { path: '/programs', icon: Activity, label: 'Program' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 px-6 py-2 pb-6 flex justify-between items-center z-50">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <motion.a
            key={item.path}
            href={item.path}
            onClick={(e) => {
              e.preventDefault();
              window.history.pushState({}, '', item.path);
              window.dispatchEvent(new PopStateEvent('popstate'));
            }}
            whileTap={{ scale: 0.9 }}
            className={`flex flex-col items-center ${isActive ? 'text-emerald-600' : 'text-slate-300'} ${item.primary ? 'relative' : ''}`}
          >
            {item.primary ? (
              <div className="bg-emerald-500 p-3 rounded-2xl shadow-lg shadow-emerald-200 text-white -mt-10">
                <item.icon size={28} />
              </div>
            ) : (
              <>
                <item.icon size={24} />
                <span className="text-[10px] mt-1 font-bold uppercase tracking-wider">{item.label}</span>
              </>
            )}
          </motion.a>
        );
      })}
    </nav>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-24 selection:bg-emerald-100">
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
            <Route path="/record" element={<PrivateRoute><RecordActivity /></PrivateRoute>} />
            <Route path="/social" element={<PrivateRoute><Social /></PrivateRoute>} />
            <Route path="/programs" element={<PrivateRoute><Programs /></PrivateRoute>} />
          </Routes>
          <NavigationWrapper />
        </BrowserRouter>
      </AuthProvider>
    </div>
  );
}

function NavigationWrapper() {
  const { user } = useAuth();
  const location = useLocation();
  if (!user || location.pathname === '/auth') return null;
  return <Navigation />;
}

