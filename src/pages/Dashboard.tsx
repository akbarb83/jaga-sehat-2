import { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { db } from '../lib/firebase';
import { collection, query, where, orderBy, limit, onSnapshot, getDocs, Timestamp } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Utensils, GlassWater, Dumbbell, Flame, Heart, TrendingUp, Bell } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export default function Dashboard() {
  const { profile, user } = useAuth();
  const [activities, setActivities] = useState<any[]>([]);
  const [stats, setStats] = useState({ in: 0, out: 0, drinks: 0 });

  useEffect(() => {
    if (!user) return;

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const q = query(
      collection(db, 'activities'),
      where('timestamp', '>=', Timestamp.fromDate(startOfDay)),
      orderBy('timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setActivities(docs);

      let calIn = 0;
      let calOut = 0;
      let drinksCount = 0;

      docs.forEach((act: any) => {
        if (act.userId === user.uid) {
          if (act.type === 'meal') calIn += act.calories || 0;
          if (act.type === 'drink') {
            calIn += act.calories || 0;
            drinksCount += 1;
          }
          if (act.type === 'exercise') calOut += act.calories || 0;
        }
      });

      setStats({ in: calIn, out: calOut, drinks: drinksCount });
    });

    return unsubscribe;
  }, [user]);

  const reminders = [
    { type: 'water', label: 'Minum Air Putih', time: '10:00', icon: GlassWater, color: 'text-blue-500', bg: 'bg-blue-50' },
    { type: 'snack', label: 'Cemilan Sehat', time: '15:30', icon: Utensils, color: 'text-orange-500', bg: 'bg-orange-50' },
    { type: 'exercise', label: 'Waktunya Olahraga', time: '17:00', icon: Dumbbell, color: 'text-purple-500', bg: 'bg-purple-50' },
  ];

  return (
    <div className="p-8">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Halo kembali,</h2>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">{profile?.displayName || 'Sahabat'} 👋</h1>
        </div>
        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-400 shadow-sm border border-slate-100 relative">
          <Bell size={20} />
          <div className="absolute top-3 right-3 w-2 h-2 bg-emerald-500 rounded-full border-2 border-white"></div>
        </div>
      </header>

      {/* Daily Summary Card */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-emerald-600 rounded-[2.5rem] p-8 text-white mb-10 shadow-2xl shadow-emerald-200 overflow-hidden relative"
      >
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
        <div className="flex justify-between items-start mb-8 relative z-10">
          <div>
            <p className="text-emerald-100 text-[10px] font-bold uppercase tracking-widest opacity-80 mb-1">Target Kalori Tersisa</p>
            <h3 className="text-4xl font-black tracking-tighter">1.450 <span className="text-lg font-medium opacity-60">kkal</span></h3>
          </div>
          <div className="bg-white/20 p-2 rounded-xl">
            <TrendingUp size={20} className="text-white" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 relative z-10">
          <div className="bg-white/15 backdrop-blur-md rounded-2xl p-4 border border-white/10">
            <Utensils size={16} className="mb-2 text-emerald-100" />
            <p className="text-[9px] opacity-80 uppercase tracking-widest font-black mb-1">Masuk</p>
            <p className="font-black text-lg">{stats.in}</p>
          </div>
          <div className="bg-white/15 backdrop-blur-md rounded-2xl p-4 border border-white/10">
            <Flame size={16} className="mb-2 text-emerald-100" />
            <p className="text-[9px] opacity-80 uppercase tracking-widest font-black mb-1">Bakar</p>
            <p className="font-black text-lg">{stats.out}</p>
          </div>
          <div className="bg-white/15 backdrop-blur-md rounded-2xl p-4 border border-white/10">
            <GlassWater size={16} className="mb-2 text-emerald-100" />
            <p className="text-[9px] opacity-80 uppercase tracking-widest font-black mb-1">Air</p>
            <p className="font-black text-lg">{stats.drinks}/8</p>
          </div>
        </div>
      </motion.div>

      {/* Reminders Section */}
      <section className="mb-10">
        <div className="flex justify-between items-center mb-5">
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Pengingat Sehat</h3>
          <span className="text-emerald-500 font-bold text-xs uppercase cursor-pointer">Edit</span>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
          {reminders.map((rem, i) => (
            <motion.div 
              key={i}
              whileTap={{ scale: 0.95 }}
              className="bg-white min-w-[160px] p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-between group cursor-pointer hover:border-emerald-200 transition-all"
            >
              <div className={`${rem.bg} ${rem.color} w-10 h-10 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110`}>
                <rem.icon size={20} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{rem.time}</p>
                <p className="text-sm font-black text-slate-700 leading-tight">{rem.label}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Feed Section */}
      <section>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Aktivitas Terkini</h3>
          <button className="text-slate-400 font-bold text-xs uppercase hover:text-emerald-500 transition-colors">Lihat Semua</button>
        </div>
        <div className="space-y-4">
          {activities.length > 0 ? (
            activities.map((act) => (
              <motion.div 
                key={act.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-5 rounded-[2rem] flex items-center gap-5 shadow-sm border border-slate-100 hover:shadow-md transition-all group cursor-pointer"
              >
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:rotate-6 ${
                  act.type === 'meal' ? 'bg-orange-50 text-orange-500' :
                  act.type === 'drink' ? 'bg-blue-50 text-blue-500' :
                  'bg-emerald-50 text-emerald-500'
                }`}>
                  {act.type === 'meal' && <Utensils size={24} />}
                  {act.type === 'drink' && <GlassWater size={24} />}
                  {act.type === 'exercise' && <Dumbbell size={24} />}
                </div>
                <div className="flex-1">
                  <p className="font-black text-slate-800 tracking-tight">{act.name || (act.type === 'meal' ? 'Makan' : act.type === 'drink' ? 'Minum' : 'Olahraga')}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase bg-slate-50 px-2 py-0.5 rounded-md">
                      {format(act.timestamp?.toDate ? act.timestamp.toDate() : new Date(act.timestamp), 'HH:mm', { locale: id })}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md uppercase">
                      {act.calories} kkal
                    </span>
                  </div>
                </div>
                {act.images?.[0] ? (
                  <img src={act.images[0]} alt="Activity" className="w-14 h-14 rounded-2xl object-cover shadow-inner" />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-200">
                     <TrendingUp size={20} />
                  </div>
                )}
              </motion.div>
            ))
          ) : (
            <div className="text-center py-12 bg-white rounded-[2rem] border-2 border-dashed border-slate-100">
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Belum ada aktivitas hari ini</p>
              <p className="text-[10px] font-medium text-slate-300 mt-2">Ayo mulai catat pola hidup sehatmu!</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
