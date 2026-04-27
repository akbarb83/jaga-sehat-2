import { useState } from 'react';
import { useAuth } from '../App';
import { db, auth } from '../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { motion } from 'motion/react';
import { User, Calendar, Scale, Ruler, Activity, Heart, Wind, LogOut, ChevronRight } from 'lucide-react';

export default function Profile() {
  const { profile, refreshProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    displayName: profile?.displayName || '',
    weight: profile?.weight || '',
    height: profile?.height || '',
    dob: profile?.dob || '',
    gender: profile?.gender || ''
  });

  const bmi = profile?.weight && profile?.height 
    ? (profile.weight / (Math.pow(profile.height / 100, 2))).toFixed(1) 
    : '-';

  const getBMICategory = (bmi: string) => {
    const val = parseFloat(bmi);
    if (isNaN(val)) return 'N/A';
    if (val < 18.5) return 'Kekurangan berat badan';
    if (val < 25) return 'Normal (Ideal)';
    if (val < 30) return 'Kelebihan berat badan';
    return 'Kegemukan (Obesitas)';
  };

  const handleUpdate = async () => {
    if (!auth.currentUser) return;
    try {
      await updateDoc(doc(db, 'users', auth.currentUser.uid), {
        ...formData,
        updatedAt: new Date().toISOString(),
        bmi: parseFloat(bmi)
      });
      await refreshProfile();
      setIsEditing(false);
    } catch (err) {
      console.error(err);
    }
  };

  const healthMetrics = [
    { label: 'BMI', value: bmi, unit: 'kg/m²', category: getBMICategory(bmi), icon: Activity, color: 'text-orange-500', bg: 'bg-orange-50' },
    { label: 'Detak Jantung', value: profile?.heartRateZone || '72', unit: 'bpm', category: 'Sangat Baik', icon: Heart, color: 'text-red-500', bg: 'bg-red-50' },
    { label: 'VO2Max', value: profile?.vo2Max || '42', unit: 'ml/kg/min', category: 'Baik', icon: Wind, color: 'text-blue-500', bg: 'bg-blue-50' },
  ];

  return (
    <div className="p-8 pb-32">
      <header className="flex flex-col items-center mb-10">
        <div className="relative mb-6">
          <div className="absolute -inset-1 bg-gradient-to-tr from-emerald-500 to-emerald-200 rounded-full blur-sm opacity-50"></div>
          <img 
            src={profile?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.uid}`} 
            alt="Profile" 
            className="w-32 h-32 rounded-full border-4 border-white shadow-2xl relative z-10"
          />
          <button className="absolute bottom-1 right-1 bg-emerald-600 p-2.5 rounded-2xl text-white shadow-xl z-20 border-2 border-white">
            <User size={20} />
          </button>
        </div>
        <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-1">{profile?.displayName}</h1>
        <div className="bg-emerald-50 px-4 py-1.5 rounded-full border border-emerald-100 italic">
          <p className="text-emerald-600 font-bold text-xs uppercase tracking-widest">{profile?.program || 'Belum memilih program'}</p>
        </div>
      </header>

      {/* Health Summary Cards */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        {healthMetrics.map((m, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`bg-white p-5 rounded-[2.5rem] text-center flex flex-col items-center justify-between shadow-sm border border-slate-100`}
          >
            <div className={`p-2.5 rounded-xl ${m.bg} ${m.color} mb-3`}>
              <m.icon size={18} />
            </div>
            <div className="mb-2">
              <p className="text-xl font-black text-slate-800 tracking-tighter">{m.value}</p>
              <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest leading-none">{m.unit}</p>
            </div>
            <p className="text-[9px] text-slate-500 font-bold uppercase tracking-tight leading-tight">{m.category}</p>
          </motion.div>
        ))}
      </div>

      {/* Personal Details */}
      <section className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 mb-10">
        <div className="flex justify-between items-center mb-8">
          <h3 className="font-black text-slate-800 uppercase tracking-widest text-xs">Informasi Personal</h3>
          <button 
            onClick={() => isEditing ? handleUpdate() : setIsEditing(true)}
            className="bg-slate-50 text-emerald-600 px-4 py-1.5 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-50 transition-colors"
          >
            {isEditing ? 'Simpan' : 'Ubah Data'}
          </button>
        </div>
        <div className="space-y-8">
          {[
            { label: 'Nama Lengkap', value: formData.displayName, key: 'displayName', icon: User },
            { label: 'Tanggal Lahir', value: formData.dob, key: 'dob', icon: Calendar, type: 'date' },
            { label: 'Berat Badan', value: formData.weight, key: 'weight', icon: Scale, unit: 'kg' },
            { label: 'Tinggi Badan', value: formData.height, key: 'height', icon: Ruler, unit: 'cm' },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-5">
              <div className="bg-slate-50 p-4 rounded-2xl text-slate-400">
                <item.icon size={20} />
              </div>
              <div className="flex-1">
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">{item.label}</p>
                {isEditing ? (
                  <input
                    type={item.type || 'text'}
                    value={item.value}
                    onChange={(e) => setFormData({ ...formData, [item.key]: e.target.value })}
                    className="w-full font-black text-slate-800 border-b-2 border-emerald-500 outline-none bg-transparent"
                  />
                ) : (
                  <p className="font-black text-slate-800 tracking-tight">{item.value || '-'} {item.unit}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* History & Logout */}
      <div className="space-y-4">
        <button className="w-full bg-slate-900 p-6 rounded-[2.5rem] shadow-xl shadow-slate-200 flex justify-between items-center group">
          <div className="flex items-center gap-4">
            <div className="bg-white/10 p-2.5 rounded-xl text-emerald-400">
              <Activity size={20} />
            </div>
            <span className="font-black text-white uppercase tracking-widest text-xs">Riwayat Aktivitas Mingguan</span>
          </div>
          <ChevronRight className="text-slate-500 group-hover:text-emerald-400 transition-colors" />
        </button>

        <button 
          onClick={() => auth.signOut()}
          className="w-full bg-white p-6 rounded-[2.5rem] border border-red-100 flex justify-center items-center gap-3 text-red-500 font-black uppercase tracking-widest text-xs hover:bg-red-50 transition-colors"
        >
          <LogOut size={20} />
          Keluar dari Akun
        </button>
      </div>
    </div>
  );
}
