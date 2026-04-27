import { useAuth } from '../App';
import { db, auth } from '../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Flame, Dumbbell, Zap, Heart, Trophy, ChevronRight } from 'lucide-react';

export default function Programs() {
  const { profile, refreshProfile } = useAuth();

  const handleSelect = async (name: string) => {
    if (!auth.currentUser) return;
    try {
      await updateDoc(doc(db, 'users', auth.currentUser.uid), {
        program: name,
        updatedAt: new Date().toISOString()
      });
      await refreshProfile();
    } catch (err) {
      console.error(err);
    }
  };

  const programs = [
    { 
      name: 'Penurunan Berat Badan', 
      desc: 'Fokus pada defisit kalori dan latihan kardio intensif.',
      icon: Flame,
      color: 'text-orange-500',
      bg: 'bg-orange-50',
      tag: 'POPULER'
    },
    { 
      name: 'Pembentukan Otot', 
      desc: 'Program latihan beban dan asupan protein tinggi.',
      icon: Dumbbell,
      color: 'text-purple-500',
      bg: 'bg-purple-50'
    },
    { 
      name: 'Pola Hidup Sehat', 
      desc: 'Menjaga keseimbangan antara nutrisi dan kebugaran.',
      icon: Heart,
      color: 'text-red-500',
      bg: 'bg-red-50'
    },
    { 
      name: 'Atlet Intensif', 
      desc: 'Latihan tingkat lanjut untuk performa maksimal.',
      icon: Zap,
      color: 'text-yellow-500',
      bg: 'bg-yellow-50'
    },
  ];

  return (
    <div className="p-8 pb-32">
      <header className="mb-10 text-center">
        <div className="w-16 h-16 bg-emerald-600 rounded-[2rem] flex items-center justify-center text-white mx-auto mb-6 shadow-xl shadow-emerald-200 rotate-3">
          <Trophy size={32} />
        </div>
        <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-2">Program Kesehatan</h1>
        <p className="text-slate-400 font-medium text-sm px-4">Pilih jalur yang tepat untuk transformasi tubuh Anda.</p>
      </header>

      <div className="space-y-6">
        {programs.map((p, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            onClick={() => handleSelect(p.name)}
            className={`relative p-8 rounded-[3rem] border-4 cursor-pointer transition-all ${
              profile?.program === p.name ? 'border-emerald-500 bg-white shadow-2xl shadow-emerald-100' : 'border-transparent bg-white shadow-sm'
            }`}
          >
            {p.tag && (
              <span className="absolute -top-3 left-10 bg-slate-900 text-white text-[9px] font-black tracking-[0.2em] px-4 py-1.5 rounded-full shadow-lg">
                {p.tag}
              </span>
            )}
            <div className="flex gap-5">
              <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center shadow-inner ${p.bg} ${p.color}`}>
                <p.icon size={28} />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-black text-slate-800 mb-1">{p.name}</h3>
                <p className="text-xs text-slate-400 leading-relaxed font-medium">{p.desc}</p>
              </div>
            </div>
            
            {profile?.program === p.name && (
              <div className="absolute top-8 right-8 text-emerald-500 bg-emerald-50 p-2 rounded-xl border border-emerald-100">
                <Trophy size={20} />
              </div>
            )}
          </motion.div>
        ))}
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        className="mt-14 bg-slate-900 rounded-[3rem] p-10 text-white text-center shadow-2xl shadow-slate-300 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/20 rounded-full blur-3xl"></div>
        <h3 className="text-2xl font-black mb-3 relative z-10">Mulai Transformasi?</h3>
        <p className="text-slate-400 font-medium text-sm mb-8 relative z-10 leading-relaxed">Dapatkan bimbingan harian yang dipersonalisasi untuk mencapai target Anda.</p>
        <button className="w-full bg-emerald-600 text-white py-5 rounded-[1.5rem] font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 shadow-xl shadow-emerald-900/40 relative z-10 active:scale-95 transition-all">
          Lihat Panduan Harian <ChevronRight size={18} />
        </button>
      </motion.div>
    </div>
  );
}
