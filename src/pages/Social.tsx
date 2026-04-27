import { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { db } from '../lib/firebase';
import { collection, query, orderBy, limit, onSnapshot, addDoc, doc, updateDoc, increment, getDocs, where } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Heart, MessageCircle, Search, UserPlus, Image as ImageIcon, Utensils, GlassWater, Dumbbell } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export default function Social() {
  const { user, profile } = useAuth();
  const [activities, setActivities] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);

  useEffect(() => {
    const q = query(
      collection(db, 'activities'),
      orderBy('timestamp', 'desc'),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setActivities(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return unsubscribe;
  }, []);

  const handleSearch = async () => {
    if (!searchTerm) return;
    const q = query(
      collection(db, 'users'),
      where('displayName', '>=', searchTerm),
      where('displayName', '<=', searchTerm + '\uf8ff'),
      limit(5)
    );
    const snap = await getDocs(q);
    setSearchResults(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  const handleLike = async (activityId: string, currentLikes: number) => {
    try {
      await updateDoc(doc(db, 'activities', activityId), {
        likesCount: increment(1)
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-8 pb-32">
      <header className="mb-10">
        <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-6">Komunitas</h1>
        
        {/* Search */}
        <div className="relative mb-6">
          <input
            type="text"
            placeholder="Cari teman seperjuangan..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyUp={(e) => e.key === 'Enter' && handleSearch()}
            className="w-full bg-white border-2 border-slate-50 p-5 pl-14 rounded-[2rem] shadow-sm focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-black text-slate-800 placeholder:text-slate-200"
          />
          <Search className="absolute left-6 top-6 text-slate-200" size={20} />
          <button 
            onClick={handleSearch}
            className="absolute right-3 top-3 bg-emerald-600 text-white px-6 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-emerald-100"
          >
            Cari
          </button>
        </div>

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="bg-white rounded-[2.5rem] p-6 shadow-2xl border border-slate-100 mb-8 space-y-6">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Hasil Pencarian</h3>
            {searchResults.map((u) => (
              <div key={u.id} className="flex items-center justify-between p-2">
                <div className="flex items-center gap-4">
                  <img src={u.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.uid}`} className="w-12 h-12 rounded-2xl border-2 border-slate-50" />
                  <div>
                    <p className="font-black text-slate-800">{u.displayName}</p>
                    <p className="text-[10px] font-bold text-emerald-500 uppercase italic tracking-wider">{u.program || 'Tanpa Program'}</p>
                  </div>
                </div>
                <button className="bg-emerald-50 text-emerald-600 p-3 rounded-2xl border border-emerald-100">
                  <UserPlus size={20} />
                </button>
              </div>
            ))}
            <button onClick={() => setSearchResults([])} className="w-full text-center text-[10px] font-black text-slate-300 uppercase tracking-widest py-2">Tutup Hasil</button>
          </div>
        )}
      </header>

      {/* Feed */}
      <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-6">Aktivitas Terkini</h3>
      <div className="space-y-10">
        {activities.map((act) => (
          <motion.div 
            key={act.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-[3rem] overflow-hidden shadow-sm border border-slate-100"
          >
            {/* Post Header */}
            <div className="p-6 flex items-center gap-4">
              <div className="relative">
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${act.userId}`} className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100" />
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white"></div>
              </div>
              <div>
                <p className="font-black text-slate-800 leading-none mb-1">Pengguna <span className="text-slate-300 italic">#{act.userId.slice(0, 4)}</span></p>
                <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">AKANKAH KAMU MENGIKUTINY?</p>
              </div>
            </div>

            {/* Post Content */}
            <div className="px-6 pb-4">
              <p className="text-slate-700 font-medium leading-relaxed mb-4">
                {act.type === 'meal' ? 'Sedang menikmati ' : act.type === 'drink' ? 'Menyegarkan diri dengan ' : 'Baru saja '}
                <span className="font-black text-emerald-600">{act.name}</span>! 
                Estimasi <span className="font-black bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md text-xs">{act.calories} kkal</span>.
              </p>
            </div>

            {/* Post Image */}
            {act.images?.[0] && (
              <div className="aspect-[4/3] w-full px-6 mb-4">
                <img src={act.images[0]} className="w-full h-full object-cover rounded-[2rem] shadow-inner" />
              </div>
            )}

            {/* Post Actions */}
            <div className="p-6 flex items-center gap-8 text-slate-400 border-t border-slate-50 bg-slate-50/20">
              <button 
                onClick={() => handleLike(act.id, act.likesCount)}
                className="flex items-center gap-2 group transition-all"
              >
                <div className={`p-2 rounded-xl transition-colors ${act.likesCount > 0 ? 'bg-emerald-50 text-emerald-500 shadow-sm shadow-emerald-100' : 'bg-white border border-slate-100 group-hover:bg-emerald-50'}`}>
                  <Heart size={18} className={act.likesCount > 0 ? 'fill-emerald-500' : ''} />
                </div>
                <span className={`text-[10px] font-black uppercase tracking-widest ${act.likesCount > 0 ? 'text-emerald-600' : ''}`}>{act.likesCount || 0} Suka</span>
              </button>
              <button className="flex items-center gap-2 group transition-all">
                <div className="p-2 rounded-xl bg-white border border-slate-100 group-hover:bg-emerald-50 group-hover:text-emerald-500 transition-colors">
                  <MessageCircle size={18} />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest">{act.commentsCount || 0} Balasan</span>
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
