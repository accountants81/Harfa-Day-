import React, { useState, useEffect } from 'react';
import { RotateCcw, Check, Sparkles, Volume2, VolumeX, HelpCircle, Plus } from 'lucide-react';

interface SubhaSectionProps {
  onDhikrPerformed: (count: number) => void;
}

const DEFAULT_DHIKRS = [
  "سبحان الله وبحمده، سبحان الله العظيم",
  "الحمد لله رب العالمين",
  "لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير",
  "الله أكبر كبيراً، والحمد لله كثيراً",
  "أستغفر الله العظيم وأتوب إليه",
  "لا حول ولا قوة إلا بالله العلي العظيم",
  "اللهم صلّ وسلم وبارك على نبينا محمد",
  "سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر"
];

export default function SubhaSection({ onDhikrPerformed }: SubhaSectionProps) {
  const [count, setCount] = useState(() => {
    return parseInt(localStorage.getItem('subha_count') || '0', 10);
  });
  
  const [limit, setLimit] = useState(() => {
    return parseInt(localStorage.getItem('subha_limit') || '33', 10);
  });

  const [selectedDhikr, setSelectedDhikr] = useState(() => {
    return localStorage.getItem('subha_selected_dhikr') || DEFAULT_DHIKRS[0];
  });

  const [customDhikr, setCustomDhikr] = useState('');
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(() => {
    return localStorage.getItem('subha_sound_enabled') !== 'false';
  });

  const [lastCompletedTime, setLastCompletedTime] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem('subha_count', count.toString());
  }, [count]);

  useEffect(() => {
    localStorage.setItem('subha_limit', limit.toString());
  }, [limit]);

  useEffect(() => {
    localStorage.setItem('subha_selected_dhikr', selectedDhikr);
  }, [selectedDhikr]);

  useEffect(() => {
    localStorage.setItem('subha_sound_enabled', soundEnabled.toString());
  }, [soundEnabled]);

  // Audio synths using Web Audio API (completely offline-friendly & doesn't load any files)
  const playGentleClick = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(650, audioCtx.currentTime); 
      osc.frequency.exponentialRampToValueAtTime(120, audioCtx.currentTime + 0.08);
      
      gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
      
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      osc.start();
      osc.stop(audioCtx.currentTime + 0.08);
    } catch (e) {
      // AudioContext blocked/not allowed until user interaction
    }
  };

  const playCompletionBell = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      // Triangle major triad for pure crystal sound
      [523.25, 659.25, 783.99].forEach((freq) => {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        
        gainNode.gain.setValueAtTime(0.06, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.8);
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.start();
        osc.stop(audioCtx.currentTime + 0.8);
      });
    } catch (e) {
      // Ignored
    }
  };

  const handleIncrement = () => {
    if (count >= limit) {
      // Already completed, we might reset or just alert
      setCount(1);
      setIsCompleted(false);
      onDhikrPerformed(1);
      playGentleClick();
      return;
    }

    const nextCount = count + 1;
    setCount(nextCount);
    onDhikrPerformed(1);

    // Vibration feedback on mobile devices where supported
    if ('vibrate' in navigator) {
      navigator.vibrate(12); // Short gentle vibe
    }

    if (nextCount === limit) {
      setIsCompleted(true);
      playCompletionBell();
      if ('vibrate' in navigator) {
        navigator.vibrate([40, 60, 100]); // Dual vibration pattern on success
      }
      setTimeout(() => {
        setIsCompleted(false);
      }, 5000);
    } else {
      playGentleClick();
    }
  };

  const handleReset = () => {
    setCount(0);
    setIsCompleted(false);
  };

  const setLimitPreset = (prst: number) => {
    setLimit(prst);
    if (count > prst) {
      setCount(0);
    }
  };

  const handleAddNewDhikr = (e: React.FormEvent) => {
    e.preventDefault();
    if (customDhikr.trim()) {
      setSelectedDhikr(customDhikr.trim());
      setIsCustomMode(false);
      setCustomDhikr('');
    }
  };

  // Progress percentage
  const progressPercent = Math.min((count / limit) * 100, 100);

  return (
    <div className="bg-white rounded-3xl p-6 shadow-md border border-[#e4e4e0] space-y-6 relative overflow-hidden">
      {/* Decorative floral background ornament */}
      <div className="absolute -left-12 -top-12 w-32 h-32 rounded-full border-10 border-[#c5a880]/5 pointer-events-none"></div>
      
      {/* Header of Section */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-[#2e4a3f] flex items-center gap-2">
          <span className="inline-block w-2.5 h-6 bg-[#c5a880] rounded"></span>
          المسبحة الإلكترونية الذكية
        </h2>
        
        {/* Audio Toggle */}
        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          id="toggle-sound-btn"
          className={`p-2 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
            soundEnabled 
              ? 'bg-[#2e4a3f]/10 text-[#2e4a3f] border-[#2e4a3f]/20' 
              : 'bg-[#warm-gray] text-gray-400 border-gray-200'
          }`}
          title={soundEnabled ? "كتم الصوت" : "تشغيل الصوت"}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </div>

      {/* Selector & custom addition */}
      <div className="space-y-3">
        <label htmlFor="dhikr-selector" className="block text-sm font-medium text-gray-700">الذّكر الحالي</label>
        
        {!isCustomMode ? (
          <div className="flex gap-2">
            <select
              id="dhikr-selector"
              value={selectedDhikr}
              onChange={(e) => {
                if (e.target.value === "__custom__") {
                  setIsCustomMode(true);
                } else {
                  setSelectedDhikr(e.target.value);
                  setCount(0);
                }
              }}
              className="flex-1 bg-[#fbfbf8] border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-[#1c2924] focus:outline-none focus:ring-2 focus:ring-[#2e4a3f]/40 font-medium"
            >
              {DEFAULT_DHIKRS.map((dhikr, idx) => (
                <option key={idx} value={dhikr}>{dhikr}</option>
              ))}
              <option value="__custom__">✍️ صياغة ذكر مخصص...</option>
            </select>
          </div>
        ) : (
          <form onSubmit={handleAddNewDhikr} className="flex gap-2">
            <input
              type="text"
              id="custom-dhikr-input"
              value={customDhikr}
              onChange={(e) => setCustomDhikr(e.target.value)}
              placeholder="اكتب الذّكر المخصص هنا..."
              required
              className="flex-1 bg-[#fbfbf8] border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2e4a3f] font-sans"
            />
            <button
              type="submit"
              id="save-custom-dhikr-btn"
              className="bg-[#2e4a3f] text-white px-4 py-2 rounded-xl hover:bg-[#1c2924] text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              حفظ
            </button>
            <button
              type="button"
              id="cancel-custom-dhikr-btn"
              onClick={() => setIsCustomMode(false)}
              className="px-3 py-2 rounded-xl border border-gray-200 text-gray-500 text-xs hover:bg-gray-50 cursor-pointer"
            >
              إلغاء
            </button>
          </form>
        )}
      </div>

      {/* Target setting options */}
      <div className="space-y-3">
        <label htmlFor="custom-limit-input" className="block text-sm font-medium text-gray-700">عدد التكرار المطلوب</label>
        <div className="flex flex-wrap gap-2 items-center">
          <button
            type="button"
            id="preset-33-btn"
            onClick={() => setLimitPreset(33)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              limit === 33
                ? 'bg-[#c5a880] text-[#1c2924] font-bold shadow-sm'
                : 'bg-[#f4f4f0] text-gray-600 hover:bg-gray-100'
            }`}
          >
            ٣٣ مرة
          </button>
          <button
            type="button"
            id="preset-100-btn"
            onClick={() => setLimitPreset(100)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              limit === 100
                ? 'bg-[#c5a880] text-[#1c2924] font-bold shadow-sm'
                : 'bg-[#f4f4f0] text-gray-600 hover:bg-gray-100'
            }`}
          >
            ١٠٠ مرة
          </button>
          <button
            type="button"
            id="preset-1000-btn"
            onClick={() => setLimitPreset(1000)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              limit === 1000
                ? 'bg-[#c5a880] text-[#1c2924] font-bold shadow-sm'
                : 'bg-[#f4f4f0] text-gray-600 hover:bg-gray-100'
            }`}
          >
            ١٠٠٠ مرة
          </button>
          
          <div className="flex items-center gap-1.5 ml-auto">
            <span className="text-xs text-gray-500 font-sans">تحديد مخصص:</span>
            <input
              type="number"
              id="custom-limit-input"
              min="1"
              value={limit}
              onChange={(e) => setLimit(Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="bg-[#fbfbf8] border border-gray-200 rounded-lg px-2 py-1 text-xs w-16 text-center font-mono font-bold focus:outline-none focus:ring-1 focus:ring-[#c5a880]"
            />
          </div>
        </div>
      </div>

      {/* Main Counter Display Block */}
      <div className="flex flex-col items-center justify-center py-4 bg-[#fbfbf8] rounded-2xl border border-[#e4e4e0] relative">
        {/* Completion elegant alert overlay */}
        {isCompleted && (
          <div className="absolute inset-0 bg-[#2e4a3f]/95 rounded-2xl flex flex-col items-center justify-center text-center p-4 z-10 transition-all duration-300">
            <div className="w-12 h-12 rounded-full bg-[#c5a880] flex items-center justify-center text-[#2e4a3f] mb-2 animate-bounce">
              <Check className="w-6 h-6 stroke-[3]" />
            </div>
            <h3 className="text-xl font-bold text-[#fbfbf8] font-sans">أكملت الذكر بنجاح!</h3>
            <p className="text-[#c5a880] text-xs mt-1 font-sans">كتب الله أجرك وتقبل خطوتك وطاعتك بنجاح.</p>
            <button
              onClick={() => setIsCompleted(false)}
              id="dismiss-completion-btn"
              className="mt-4 bg-[#c5a880] text-[#2e4a3f] text-xs font-bold px-4 py-1.5 rounded-lg hover:bg-[#b48e56] cursor-pointer transition-colors"
            >
              متابعة التسبيح
            </button>
          </div>
        )}

        {/* Counter Circle indicator */}
        <div className="relative w-48 h-48 flex items-center justify-center">
          {/* Radial Arc Track */}
          <svg className="absolute w-full h-full transform -rotate-90">
            <circle
              cx="96"
              cy="96"
              r="80"
              className="stroke-gray-100 fill-none"
              strokeWidth="8"
            />
            <circle
              cx="96"
              cy="96"
              r="80"
              className="stroke-[#2e4a3f] fill-none transition-all duration-150"
              strokeWidth="8"
              strokeDasharray={2 * Math.PI * 80}
              strokeDashoffset={2 * Math.PI * 80 * (1 - progressPercent / 100)}
              strokeLinecap="round"
            />
          </svg>

          {/* Core digit and preset info */}
          <div className="text-center">
            <div className="text-xs text-gray-500 font-medium font-sans mb-1">العدد الحالي</div>
            <div className="text-5xl font-extrabold font-mono text-[#2e4a3f] tracking-tight">{count}</div>
            <div className="text-xs font-bold font-mono text-[#c5a880] mt-1.5">الهدف: {limit}</div>
          </div>
        </div>

        {/* Selected text description */}
        <p className="text-center px-4 mt-2 text-sm font-semibold text-[#2e4a3f] italic max-w-sm line-clamp-2">
          "{selectedDhikr}"
        </p>
      </div>

      {/* Main Trigger Actions */}
      <div className="flex items-center justify-center gap-4">
        {/* Reset Counter Button */}
        <button
          onClick={handleReset}
          id="reset-counter-btn"
          className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-[#warm-gray] border border-gray-200 text-gray-600 hover:text-red-700 hover:bg-red-50 hover:border-red-100 transition-all cursor-pointer w-20"
          title="تصفير العداد لـ 0"
        >
          <RotateCcw className="w-5 h-5" />
          <span className="text-[10px] font-bold font-sans">تصفير</span>
        </button>

        {/* LARGE TOUCH COUNTER BUTTON */}
        <button
          onClick={handleIncrement}
          id="increment-subha-btn"
          className="flex-1 max-w-[240px] h-16 rounded-2xl bg-[#2e4a3f] hover:bg-[#1a2d25] text-white font-bold text-center tracking-wider text-lg shadow-lg shadow-[#2e4a3f]/20 hover:shadow-xl hover:shadow-[#2e4a3f]/30 active:scale-98 transition-all duration-75 cursor-pointer flex items-center justify-center gap-2 border border-[#c5a880]/30"
        >
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#c5a880] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-[#c5a880]"></span>
          </span>
          تسبيح (اضغط هنا)
        </button>
      </div>
    </div>
  );
}
