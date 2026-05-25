import React, { useState, useEffect } from 'react';
import { Timer, Trophy, CheckSquare, Sparkles, Heart, HelpCircle, Edit3, Settings } from 'lucide-react';

interface CountdownHeaderProps {
  completedTasksCount: number;
  totalTasksCount: number;
  totalDhikrCount: number;
  totalAminCount: number;
}

export default function CountdownHeader({
  completedTasksCount,
  totalTasksCount,
  totalDhikrCount,
  totalAminCount
}: CountdownHeaderProps) {
  // Configurable Target Date and Time. Default is Day of Arafah sunset (roughly 2026-05-27T19:00 or customized)
  const [targetDateTimeStr, setTargetDateTimeStr] = useState(() => {
    return localStorage.getItem('arafah_target_datetime') || '2026-05-27T19:00';
  });
  const [showSettings, setShowSettings] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false });

  // Calculate time remaining until the specified target date and time
  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const target = new Date(targetDateTimeStr);
      
      const diff = target.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true });
        return;
      }

      const totalSecs = Math.floor(diff / 1000);
      const days = Math.floor(totalSecs / (3600 * 24));
      const hours = Math.floor((totalSecs % (3600 * 24)) / 3600);
      const minutes = Math.floor((totalSecs % 3600) / 60);
      const seconds = totalSecs % 60;

      setTimeLeft({ days, hours, minutes, seconds, isPast: false });
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [targetDateTimeStr]);

  const handleSaveSunset = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    localStorage.setItem('arafah_target_datetime', targetDateTimeStr);
    setShowSettings(false);
  };

  return (
    <header className="relative overflow-hidden rounded-3xl bg-[#2e4a3f] text-[#fbfbf8] p-6 md:p-8 shadow-xl mb-8 border border-[#c5a880]/20">
      {/* Visual background accents */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-radial from-[#c5a880]/15 to-transparent rounded-full -mr-20 -mt-20 blur-2xl"></div>
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-radial from-[#c5a880]/10 to-transparent rounded-full -ml-16 -mb-16 blur-xl"></div>

      <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
        {/* Title and Islamic Welcome */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1c2924]/50 border border-[#c5a880]/30 text-xs text-[#c5a880] font-medium font-mono">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>٩ ذو الحجة ١٤٤٧ هـ</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#fbfbf8] font-sans">
            خطة يوم عرفة المبارك
          </h1>
          <p className="text-[#fbfbf8]/80 text-sm md:text-base max-w-md font-sans">
            "خَيْرُ الدُّعَاءِ دُعَاءُ يَوْمِ عَرَفَةَ" - اغتنم ساعات هذا اليوم العظيم لتنال عظيم الأجر والعتق.
          </p>
        </div>

        {/* Dynamic Countdown */}
        <div className="bg-[#1c2924]/60 backdrop-blur-md rounded-2xl p-4 md:p-5 border border-[#c5a880]/25 self-start md:self-center min-w-[280px]">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 text-xs text-[#c5a880] font-medium">
              <Timer className="w-3.5 h-3.5" />
              <span>الوقت المتبقي لغروب شمس يوم عرفة</span>
            </div>
            
            <button 
              onClick={() => setShowSettings(!showSettings)}
              id="sunset-settings-btn"
              className="p-1 rounded text-[#fbfbf8]/60 hover:text-[#c5a880] transition-colors"
              title="تعديل وقت ونهاية يوم عرفة"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          </div>

          {showSettings ? (
            <form onSubmit={handleSaveSunset} className="flex flex-col gap-2 mt-2.5">
              <div className="flex flex-col gap-1">
                <label htmlFor="sunset-time-input" className="text-[10px] text-gray-300">حدد تاريخ ووقت نهاية يوم عرفة:</label>
                <input
                  type="datetime-local"
                  id="sunset-time-input"
                  value={targetDateTimeStr}
                  onChange={(e) => setTargetDateTimeStr(e.target.value)}
                  className="bg-[#2e4a3f] text-white border border-[#c5a880]/50 rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#c5a880]"
                />
              </div>
              <button 
                type="submit"
                id="save-sunset-btn"
                className="bg-[#c5a880] text-[#2e4a3f] text-xs font-bold py-1 px-4 rounded hover:bg-[#b48e56] transition-colors cursor-pointer self-end"
              >
                حفظ التعديل
              </button>
            </form>
          ) : (
            <div>
              {timeLeft.isPast ? (
                <div className="text-center py-1">
                  <span className="text-[#c5a880] font-bold text-sm block">تقبل الله طاعتكم وصيامكم ✨</span>
                  <span className="text-xs text-[#fbfbf8]/70">انقضى وقت صلاة المغرب وعتقاء يوم عرفة</span>
                </div>
              ) : (
                <div className="flex items-center gap-3 justify-center text-center font-mono" dir="ltr">
                  <div className="flex flex-col">
                    <span className="text-xl md:text-2xl font-bold text-[#fbfbf8] tracking-widest leading-none">
                      {String(timeLeft.days).padStart(2, '0')}
                    </span>
                    <span className="text-[9px] uppercase text-[#fbfbf8]/60 mt-1 font-sans">يوم</span>
                  </div>
                  <span className="text-lg text-[#c5a880] animate-pulse">:</span>
                  <div className="flex flex-col">
                    <span className="text-xl md:text-2xl font-bold text-[#fbfbf8] tracking-widest leading-none">
                      {String(timeLeft.hours).padStart(2, '0')}
                    </span>
                    <span className="text-[9px] uppercase text-[#fbfbf8]/60 mt-1 font-sans">ساعة</span>
                  </div>
                  <span className="text-lg text-[#c5a880] animate-pulse">:</span>
                  <div className="flex flex-col">
                    <span className="text-xl md:text-2xl font-bold text-[#fbfbf8] tracking-widest leading-none">
                      {String(timeLeft.minutes).padStart(2, '0')}
                    </span>
                    <span className="text-[9px] uppercase text-[#fbfbf8]/60 mt-1 font-sans">دقيقة</span>
                  </div>
                  <span className="text-lg text-[#c5a880] animate-pulse">:</span>
                  <div className="flex flex-col">
                    <span className="text-xl md:text-2xl font-bold text-[#c5a880] tracking-widest leading-none">
                      {String(timeLeft.seconds).padStart(2, '0')}
                    </span>
                    <span className="text-[9px] uppercase text-[#fbfbf8]/60 mt-1 font-sans">ثانية</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Progress Cards Summary Block */}
      <div className="grid grid-cols-3 gap-3 mt-6 border-t border-[#fbfbf8]/10 pt-6">
        <div className="flex flex-col items-center p-2.5 rounded-xl bg-[#1c2924]/30 border border-[#fbfbf8]/5 text-center">
          <div className="inline-flex items-center justify-center p-1.5 rounded-lg bg-[#2e4a3f]/80 text-[#c5a880] mb-1">
            <CheckSquare className="w-4 h-4" />
          </div>
          <span className="text-[11px] text-[#fbfbf8]/70 block font-sans">إنجاز المهام</span>
          <span className="text-sm md:text-base font-bold font-mono text-[#fbfbf8] mt-0.5">
            {completedTasksCount} / {totalTasksCount}
          </span>
        </div>
        
        <div className="flex flex-col items-center p-2.5 rounded-xl bg-[#1c2924]/30 border border-[#fbfbf8]/5 text-center">
          <div className="inline-flex items-center justify-center p-1.5 rounded-lg bg-[#2e4a3f]/80 text-[#c5a880] mb-1">
            <Trophy className="w-4 h-4" />
          </div>
          <span className="text-[11px] text-[#fbfbf8]/70 block font-sans">إجمالي التسبيح</span>
          <span className="text-sm md:text-base font-bold font-mono text-[#fbfbf8] mt-0.5">
            {totalDhikrCount}
          </span>
        </div>

        <div className="flex flex-col items-center p-2.5 rounded-xl bg-[#1c2924]/30 border border-[#fbfbf8]/5 text-center">
          <div className="inline-flex items-center justify-center p-1.5 rounded-lg bg-[#2e4a3f]/80 text-[#c5a880] mb-1">
            <Heart className="w-4 h-4" />
          </div>
          <span className="text-[11px] text-[#fbfbf8]/70 block font-sans">الحوقل والأدعية</span>
          <span className="text-sm md:text-base font-bold font-mono text-[#fbfbf8] mt-0.5">
            {totalAminCount}
          </span>
        </div>
      </div>
    </header>
  );
}
