import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { db } from '../lib/firebase';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Image as ImageIcon, Utensils, GlassWater, Dumbbell, X, Save, Sparkles, Loader2 } from 'lucide-react';
import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export default function RecordActivity() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [type, setType] = useState<'meal' | 'drink' | 'exercise'>('meal');
  const [images, setImages] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [calories, setCalories] = useState('');
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    
    Array.from(files).slice(0, 3 - images.length).forEach((file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImages(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const analyzeImage = async () => {
    if (images.length === 0) return;
    setAnalyzing(true);
    try {
      const prompt = `Ini adalah foto ${type === 'meal' ? 'makanan' : 'minuman'}. Tolong berikan estimasi nama menu dan jumlah kalori. Berikan dalam bahasa Indonesia.`;
      
      const imagePart = {
        inlineData: {
          data: images[0].split(',')[1],
          mimeType: "image/jpeg"
        }
      };

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ parts: [{ text: prompt }, imagePart] }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              calories: { type: Type.NUMBER }
            },
            required: ["name", "calories"]
          }
        }
      });
      
      const data = JSON.parse(response.text || '{}');
      
      if (data.name) setName(data.name);
      if (data.calories) setCalories(data.calories.toString());
    } catch (err) {
      console.error("Analysis failed:", err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await addDoc(collection(db, 'activities'), {
        userId: user.uid,
        type,
        name,
        calories: parseInt(calories) || 0,
        details,
        images,
        timestamp: Timestamp.now(),
        likesCount: 0,
        commentsCount: 0
      });
      navigate('/');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const types = [
    { id: 'meal', label: 'Makan', icon: Utensils, color: 'bg-orange-500', bg: 'bg-orange-50', text: 'text-orange-600' },
    { id: 'drink', label: 'Minum', icon: GlassWater, color: 'bg-blue-500', bg: 'bg-blue-50', text: 'text-blue-600' },
    { id: 'exercise', label: 'Olahraga', icon: Dumbbell, color: 'bg-purple-500', bg: 'bg-purple-50', text: 'text-purple-600' },
  ];

  return (
    <div className="p-8 pb-32 max-w-lg mx-auto">
      <header className="flex justify-between items-center mb-10">
        <h1 className="text-3xl font-black text-slate-800 tracking-tight">Catat Aktivitas</h1>
        <button onClick={() => navigate(-1)} className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-400 shadow-sm border border-slate-100">
          <X size={20} />
        </button>
      </header>

      {/* Select Type */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        {types.map((t) => (
          <button
            key={t.id}
            onClick={() => setType(t.id as any)}
            className={`flex flex-col items-center p-5 rounded-[2.5rem] transition-all border-4 ${
              type === t.id ? `border-emerald-500 bg-white shadow-xl shadow-emerald-50` : 'border-transparent bg-white shadow-sm'
            }`}
          >
            <div className={`p-4 rounded-2xl mb-2 ${type === t.id ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-100' : 'bg-slate-50 text-slate-300'}`}>
              <t.icon size={24} />
            </div>
            <span className={`text-[10px] uppercase font-bold tracking-widest ${type === t.id ? 'text-emerald-600' : 'text-slate-400'}`}>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Image Upload */}
      <div className="mb-10">
        <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-5 flex justify-between items-center">
          Unggah Foto
          <span className="bg-slate-100 px-2 py-0.5 rounded text-[10px] font-black text-slate-400">{images.length}/3</span>
        </h3>
        <div className="flex gap-4">
          <AnimatePresence>
            {images.map((img, i) => (
              <motion.div 
                key={i} 
                initial={{ scale: 0.8, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }} 
                exit={{ scale: 0.8, opacity: 0 }}
                className="relative w-24 h-24 rounded-[1.5rem] overflow-hidden shadow-md border-2 border-white"
              >
                <img src={img} className="w-full h-full object-cover" />
                <button 
                  onClick={() => setImages(prev => prev.filter((_, idx) => idx !== i))}
                  className="absolute top-1 right-1 bg-slate-900/60 p-1.5 rounded-xl text-white backdrop-blur-sm shadow-lg"
                >
                  <X size={12} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
          {images.length < 3 && (
            <label className="w-24 h-24 rounded-[1.5rem] border-4 border-dashed border-slate-100 bg-slate-50/50 flex flex-col items-center justify-center text-slate-300 hover:border-emerald-500 hover:text-emerald-500 hover:bg-emerald-50 cursor-pointer transition-all">
              <Camera size={24} />
              <input type="file" accept="image/*" multiple onChange={handleImagePick} className="hidden" />
            </label>
          )}
        </div>
        {(type === 'meal' || type === 'drink') && images.length > 0 && (
          <button 
            onClick={analyzeImage}
            disabled={analyzing}
            className="w-full mt-6 flex items-center justify-center gap-2 py-4 bg-emerald-50 text-emerald-600 rounded-2xl font-black text-xs uppercase tracking-widest border-2 border-emerald-100 hover:bg-emerald-100 transition-all shadow-sm"
          >
            {analyzing ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
            {analyzing ? 'Menganalisis Konten...' : 'Analisis dengan AI Berbasis Gambar'}
          </button>
        )}
      </div>

      {/* Form Fields */}
      <div className="space-y-8">
        <div>
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Nama {type === 'exercise' ? 'Olahraga' : type === 'meal' ? 'Makanan' : 'Minuman'}</label>
          <input
            type="text"
            placeholder={`Masukan nama ${type === 'meal' ? 'makanan' : 'aktivitas'}`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-white border-2 border-slate-50 p-5 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-black text-slate-800 placeholder:text-slate-200"
          />
        </div>
        <div className="grid grid-cols-2 gap-5">
          <div className="bg-emerald-50 p-6 rounded-[2rem] border-2 border-emerald-100">
            <label className="block text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1 italic">Kalori (kkal)</label>
            <input
              type="number"
              placeholder="0"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              className="w-full bg-transparent p-0 outline-none font-black text-3xl text-emerald-900 placeholder:text-emerald-200"
            />
          </div>
          <div className="bg-slate-50 p-6 rounded-[2rem] border-2 border-slate-100">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Waktu</label>
            <input
              type="time"
              defaultValue={new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })}
              className="w-full bg-transparent p-0 outline-none font-black text-xl text-slate-800"
            />
          </div>
        </div>
        <div>
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Detail & Catatan</label>
          <textarea
            rows={3}
            placeholder="Bagaimana perasaanmu setelah ini?"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            className="w-full bg-white border-2 border-slate-50 p-5 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-medium text-slate-800 placeholder:text-slate-200 resize-none"
          />
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={loading || !name}
        className="w-full mt-12 bg-emerald-600 text-white py-6 rounded-[2rem] font-black text-sm uppercase tracking-[0.2em] flex items-center justify-center gap-3 shadow-2xl shadow-emerald-200 disabled:opacity-50 hover:bg-emerald-700 transition-all active:scale-95"
      >
        {loading ? <Loader2 className="animate-spin" /> : <Save size={20} />}
        SIMPAN AKTIVITAS
      </button>
    </div>
  );
}
