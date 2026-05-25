import React, { useState, useEffect } from 'react';
import { Prayer } from '../types';
import { Heart, Plus, Trash2, RefreshCw, Send, HelpCircle } from 'lucide-react';

interface PrayersSectionProps {
  prayers: Prayer[];
  setPrayers: React.Dispatch<React.SetStateAction<Prayer[]>>;
}

const DEFAULT_PRAYERS: Prayer[] = [
  {
    id: 'p1',
    text: 'اللهم اغفر لي وارحمني وعافني واهدني وارزقني، واجعلني في هذا اليوم المبارك من عتقائك من النار.',
    aminCount: 0,
    isCustom: false
  },
  {
    id: 'p2',
    text: 'اللهم اعتق رقبتي ورقاب والديّ وأهلي وأحبابي من النار، ووسع لنا في الرزق الحلال وجنبنا الفتن ما ظهر منها وما بطن.',
    aminCount: 0,
    isCustom: false
  },
  {
    id: 'p3',
    text: 'اللهم تقبل مني القليل واعفُ عني الكثير، واجعل سعيي مشكورًا، وذنبي مغفورًا، وعملي صالحًا مقبولًا في هذا اليوم الشريف.',
    aminCount: 0,
    isCustom: false
  },
  {
    id: 'p4',
    text: 'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد يحيي ويميت وهو على كل شيء قدير. (أفضل دعاء يوم عرفة ودعاء الأنبياء من قبلي).',
    aminCount: 0,
    isCustom: false
  },
  {
    id: 'p5',
    text: 'اللهم اجعل لي من كل هم فرجًا ومخرجًا، ومن كل ضيق يتملكني يسرًا واتساعًا، وعوضني خيرًا عما فقدت ونورًا في دربي.',
    aminCount: 0,
    isCustom: false
  }
];

export default function PrayersSection({ prayers, setPrayers }: PrayersSectionProps) {
  const [customText, setCustomText] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(() => {
    return localStorage.getItem('subha_sound_enabled') !== 'false';
  });

  // Track sound state sync from global storage too
  useEffect(() => {
    const handleStorageChange = () => {
      setSoundEnabled(localStorage.getItem('subha_sound_enabled') !== 'false');
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Load Prayers from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('arafah_prayers');
    if (saved) {
      try {
        setPrayers(JSON.parse(saved));
      } catch (e) {
        setPrayers(DEFAULT_PRAYERS);
      }
    } else {
      setPrayers(DEFAULT_PRAYERS);
      localStorage.setItem('arafah_prayers', JSON.stringify(DEFAULT_PRAYERS));
    }
  }, [setPrayers]);

  // Sync to localStorage
  const updatePrayersState = (newPrayers: Prayer[]) => {
    setPrayers(newPrayers);
    localStorage.setItem('arafah_prayers', JSON.stringify(newPrayers));
  };

  // Synthesize soft high chime on "Amin" click
  const playAminSound = () => {
    // Check if sound enabled globally
    const isEnabled = localStorage.getItem('subha_sound_enabled') !== 'false';
    if (!isEnabled) return;

    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      osc.type = 'sine';
      // Beautiful high-tuned soft crystal chime
      osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 high note
      osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.15); // fade down

      gainNode.gain.setValueAtTime(0.03, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);

      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);
    } catch (e) {
      // Ignored
    }
  };

  const handleAminIncrement = (id: string) => {
    const updated = prayers.map(p => {
      if (p.id === id) {
        return { ...p, aminCount: p.aminCount + 1 };
      }
      return p;
    });
    updatePrayersState(updated);
    
    // Play sound and trigger feedback
    playAminSound();
    if ('vibrate' in navigator) {
      navigator.vibrate(8);
    }
  };

  const handleResetCounter = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = prayers.map(p => {
      if (p.id === id) {
        return { ...p, aminCount: 0 };
      }
      return p;
    });
    updatePrayersState(updated);
  };

  const handleCreatePrayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customText.trim()) return;

    const newPrayer: Prayer = {
      id: Date.now().toString(),
      text: customText.trim(),
      aminCount: 0,
      isCustom: true
    };

    updatePrayersState([...prayers, newPrayer]);
    setCustomText('');
    setShowAddForm(false);
  };

  const handleDeleteCustomPrayer = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const remaining = prayers.filter(p => p.id !== id);
    updatePrayersState(remaining);
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-md border border-[#e4e4e0] space-y-6">
      
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2.5 h-6 bg-[#c5a880] rounded"></span>
          <h2 className="text-xl font-bold text-[#2e4a3f]">كنز الدعاء المستجاب ورجاء الإجابة</h2>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          id="add-prayer-toggle-btn"
          className="bg-[#2e4a3f] text-white px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-[#1a2d25] flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-97 cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#c5a880]" />
          إضافة دعاء مخصص
        </button>
      </div>

      {/* Add Custom Prayer Subform */}
      {showAddForm && (
        <form onSubmit={handleCreatePrayer} className="bg-[#fbfbf8] p-4 rounded-2xl border border-[#e4e4e0] space-y-3 font-sans animate-fade-in">
          <label htmlFor="custom-prayer-textarea" className="block text-xs font-bold text-[#2e4a3f]">اكتب دعاءك المخصص بكل خشوع ويقين</label>
          <textarea
            id="custom-prayer-textarea"
            rows={2}
            required
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder="مثال: اللهم يا مقلب القلوب ثبت قلبي على دينك واغفر للوالدين والمؤمنين والمؤمنات..."
            className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-1 focus:ring-[#2e4a3f] focus:outline-none"
          />
          <div className="flex items-center gap-2 justify-end">
            <button
              type="button"
              id="cancel-custom-prayer-btn"
              onClick={() => setShowAddForm(false)}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg text-gray-500 hover:bg-gray-100 cursor-pointer"
            >
              إلغاء التراجع
            </button>
            <button
              type="submit"
              id="save-custom-prayer-btn"
              className="px-4 py-1.5 text-xs font-extrabold rounded-lg bg-[#2e4a3f] text-white hover:bg-[#1f332b] shadow-sm cursor-pointer inline-flex items-center gap-1"
            >
              <Send className="w-3.5 h-3.5 text-[#c5a880] rtl:rotate-180" />
              تثبيت الدعاء
            </button>
          </div>
        </form>
      )}

      {/* Prayers list container */}
      <div className="space-y-4">
        {prayers.map((prayer) => (
          <div
            key={prayer.id}
            className="p-4 rounded-2xl border border-gray-100 bg-[#fbfbf8] hover:border-[#c5a880]/20 hover:bg-white transition-all duration-150 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            {/* Heart bullet and Du'a Content */}
            <div className="flex items-start gap-2.5 flex-1">
              <span className="p-1 rounded-full bg-[#2e4a3f]/5 text-[#c5a880] mt-0.5 shrink-0">
                <Heart className="w-4 h-4 fill-[#c5a880]/15" />
              </span>
              <p className="text-sm text-[#1a2420] font-medium leading-relaxed font-sans first-letter:float-right">
                {prayer.text}
              </p>
            </div>

            {/* Micro Amin tracker action */}
            <div className="flex items-center gap-2 self-end md:self-center shrink-0">
              
              {/* Incremental Amin trigger */}
              <button
                onClick={() => handleAminIncrement(prayer.id)}
                id={`amin-btn-${prayer.id}`}
                className="bg-[#2e4a3f] hover:bg-[#1a2e25] text-white rounded-xl px-4 py-2 text-xs font-bold leading-none flex items-center gap-1.5 transition-all active:scale-95 shadow-md shadow-[#2e4a3f]/10 cursor-pointer border border-[#c5a880]/15"
              >
                <span>آمين</span>
                <span className="font-mono bg-[#1c2924] text-[#c5a880] px-1.5 py-0.5 rounded text-[10px] font-bold">
                  {prayer.aminCount}
                </span>
              </button>

              {/* Reset Individual Prayer Amin Count */}
              {prayer.aminCount > 0 && (
                <button
                  onClick={(e) => handleResetCounter(prayer.id, e)}
                  id={`reset-amin-${prayer.id}`}
                  className="p-2 rounded-lg text-gray-400 hover:text-orange-600 hover:bg-orange-50 transition-colors cursor-pointer"
                  title="إعادة ضبط العداد"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              )}

              {/* Delete Custom Prayer Option */}
              {prayer.isCustom && (
                <button
                  onClick={(e) => handleDeleteCustomPrayer(prayer.id, e)}
                  id={`delete-custom-prayer-${prayer.id}`}
                  className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  title="حذف الدعاء"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}

            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
