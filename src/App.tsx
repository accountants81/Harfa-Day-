import { useState, useEffect } from 'react';
import { Task, Prayer } from './types';
import CountdownHeader from './components/CountdownHeader';
import SubhaSection from './components/SubhaSection';
import TasksSection from './components/TasksSection';
import PrayersSection from './components/PrayersSection';
import { HelpCircle, RefreshCw, Sparkles, Smartphone, Award, Moon } from 'lucide-react';

export default function App() {
  // Shared States with local cache
  const [tasks, setTasks] = useState<Task[]>([]);
  const [prayers, setPrayers] = useState<Prayer[]>([]);
  const [totalDhikrToday, setTotalDhikrToday] = useState(() => {
    return parseInt(localStorage.getItem('arafah_total_dhikr_today') || '0', 10);
  });

  const [showPwaGuide, setShowPwaGuide] = useState(false);
  const [showResetWarning, setShowResetWarning] = useState(false);

  // Sync total dhikr to localStorage
  const handleDhikrPerformed = (amount: number) => {
    setTotalDhikrToday(prev => {
      const next = prev + amount;
      localStorage.setItem('arafah_total_dhikr_today', next.toString());
      return next;
    });
  };

  // Computations
  const completedTasksCount = tasks.filter(t => t.status === 'completed').length;
  const totalTasksCount = tasks.length;
  
  const totalAminCount = prayers.reduce((sum, p) => sum + p.aminCount, 0);

  // Hard Reset Day Function (resets counters & task states to defaults)
  const handleFullReset = () => {
    localStorage.removeItem('subha_count');
    localStorage.removeItem('arafah_total_dhikr_today');
    localStorage.removeItem('arafah_tasks');
    localStorage.removeItem('arafah_prayers');
    
    // Reload state or trigger re-pull
    setTotalDhikrToday(0);
    window.location.reload(); 
  };

  return (
    <div className="min-h-screen bg-[#fbfbf8] text-[#1a2420] pb-16 px-4 md:px-8 font-sans antialiased" dir="rtl">
      
      {/* Top Floating Mini Header */}
      <nav id="top-nav-bar" className="max-w-7xl mx-auto py-4 mb-2 flex items-center justify-between border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#2e4a3f] flex items-center justify-center text-[#c5a880]">
            <Moon className="w-4 h-4 fill-[#c5a880]" />
          </div>
          <span className="font-bold text-[#2e4a3f] tracking-tight font-sans text-sm md:text-base">
            خطة يوم عرفة
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* PWA installation guide button */}
          <button
            onClick={() => setShowPwaGuide(!showPwaGuide)}
            id="pwa-install-guide-btn"
            className="px-3 py-1.5 rounded-xl border border-gray-200 hover:border-[#c5a880]/40 bg-white text-xs font-bold text-gray-700 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Smartphone className="w-3.5 h-3.5 text-[#2e4a3f]" />
            <span>تثبيت كـ تطبيق للجوال</span>
          </button>

          {/* Master reset state trigger */}
          <button
            onClick={() => setShowResetWarning(true)}
            id="trigger-master-reset-btn"
            className="p-1.5 md:px-3 md:py-1.5 rounded-xl border border-gray-100 hover:border-red-200 text-gray-500 hover:text-red-650 bg-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
            title="إعادة ضبط اليوم بالكامل"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">إعادة تهيئة اليوم</span>
          </button>
        </div>
      </nav>

      {/* Main Container Core */}
      <main className="max-w-7xl mx-auto mt-2">
        
        {/* Dynamic Countdown Header Banner */}
        <CountdownHeader
          completedTasksCount={completedTasksCount}
          totalTasksCount={totalTasksCount}
          totalDhikrCount={totalDhikrToday}
          totalAminCount={totalAminCount}
        />

        {/* PWA Instruction Block (If active toggle) */}
        {showPwaGuide && (
          <div className="bg-[#e9eff2]/45 border border-[#c5a880]/30 rounded-3xl p-6 mb-8 text-[#2e4a3f] font-sans relative overflow-hidden animate-fade-in animate-slide-up">
            <h3 className="font-extrabold text-[#2e4a3f] text-base mb-3 flex items-center gap-2">
              <Smartphone className="w-4.5 h-4.5 text-[#c5a880] animate-bounce" />
              دليل تثبيت تطبيق "خطة يوم عرفة" على الموبايل
            </h3>
            <p className="text-xs text-[#2e4a3f]/90 leading-relaxed mb-4">
              هذه اليومية تعمل كـ <strong>تطبيق ويب تقدمي (PWA)</strong>، مما يعني أنه يمكنك تثبيته وتشغيله كأنه تطبيق جوال حقيقي تمامًا حتى في حالة <strong>عدم تواجد أي اتصال بالإنترنت</strong>!
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                <span className="text-xs font-bold text-[#c5a880] block mb-1">أجهزة أندرويد و كروم (Android / Chrome):</span>
                <p className="text-xs text-gray-600 leading-relaxed">
                  اضغط على زر الخيارات (<strong>النقاط الثلاث</strong>) بأعلى متصفح Chrome، ثم اضغط على خيار <strong>"تثبيت التطبيق"</strong> أو <strong>"إضافة إلى الشاشة الرئيسية"</strong>.
                </p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                <span className="text-xs font-bold text-[#c5a880] block mb-1">أجهزة آيفون وآيباد (iOS / Safari):</span>
                <p className="text-xs text-gray-600 leading-relaxed">
                  افتح الرابط في متصفح Safari، واضغط على زر <strong>"مشاركة" (Share)</strong> في أسفل الشاشة، ثم مرر للأسفل واختر <strong>"إضافة إلى الشاشة الرئيسية" (Add to Home Screen)</strong>.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Responsive Columns Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Right Column: Smart Subha (spans 5 cols on lg) */}
          <section id="subha-column" className="lg:col-span-5 h-full">
            <SubhaSection onDhikrPerformed={handleDhikrPerformed} />
          </section>

          {/* Left Column: Tasks and Prayers Stack (spans 7 cols on lg) */}
          <section id="activities-column" className="lg:col-span-7 space-y-6">
            
            {/* Planner list activities section */}
            <TasksSection tasks={tasks} setTasks={setTasks} />

            {/* Supplication lists block */}
            <PrayersSection prayers={prayers} setPrayers={setPrayers} />
            
          </section>

        </div>

        {/* Expandable Wisdom Board and Spiritual FAQ */}
        <footer className="mt-12 bg-white rounded-3xl p-6 border border-[#e4e4e0] space-y-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#c5a880]" />
            <h3 className="font-extrabold text-sm md:text-base text-[#2e4a3f]">آداب وفضل يوم عرفة المبارك</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-gray-600 leading-relaxed">
            <div className="space-y-1">
              <span className="font-bold text-[#2e4a3f] block">صيام يوم عرفة:</span>
              <p>يكفر ذنوب السنة الماضية والتي قبلها للغير حجاج، وهو سُنّة مؤكدة للتقرب إلى الله وطلب الرحمة الواسعة.</p>
            </div>
            <div className="space-y-1">
              <span className="font-bold text-[#2e4a3f] block">أفضل الذكر في عرفة:</span>
              <p>"لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير"؛ كرره مئات المرات بقلب خاشع ومحضر.</p>
            </div>
          </div>
          <div className="text-center pt-4 border-t border-gray-50 text-[10px] text-gray-400">
            تطبيق خطة يوم عرفة © {new Date().getFullYear()} - يعمل محليًا بالكامل بدون خوادم لحفظ خصوصية أدعيتك في أمان تام.
          </div>
        </footer>

      </main>

      {/* SECURE RESET CONFIRMATION DIALOG MODAL */}
      {showResetWarning && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in font-sans">
          <div className="bg-white rounded-3xl p-6 shadow-xl max-w-sm w-full border border-red-100 text-center space-y-4">
            
            <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center text-red-500 mx-auto">
              <RefreshCw className="w-6 h-6 animate-spin-slow" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-extrabold text-[#2e4a3f]">تأكيد إعادة تهيئة البيانات؟</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                سيؤدي هذا الإجراء إلى حذف كافة أعداد التسبيح، والمهام المخصصة، والأدعية التي أضفتها يدويًا وإرجاعها للقيم الافتراضية. هل أنت متأكد؟
              </p>
            </div>

            {/* Actions list */}
            <div className="flex items-center gap-3 justify-center pt-2">
              <button
                onClick={() => setShowResetWarning(false)}
                id="cancel-reset-btn"
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                تراجع
              </button>
              
              <button
                onClick={handleFullReset}
                id="confirm-reset-btn"
                className="px-5 py-2 text-xs font-extrabold rounded-xl bg-red-600 text-white hover:bg-red-700 transition-all shadow-md cursor-pointer"
              >
                نعم، احذف وأعد التهيئة
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
