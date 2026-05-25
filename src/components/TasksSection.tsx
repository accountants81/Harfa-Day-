import React, { useState, useEffect } from 'react';
import { Task } from '../types';
import { Plus, Check, X, Pencil, Trash2, Calendar, ClipboardList, Filter } from 'lucide-react';

interface TasksSectionProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}

const DEFAULT_TASKS: Task[] = [
  {
    id: '1',
    title: 'صيام يوم عرفة',
    details: 'صيام السُّنّة المؤكدة التي تكفر ذنوب السنة الماضية والسنة القادمة بإذن الله.',
    status: 'pending',
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    title: 'الصلوات الخمس بالمسجد وفي جماعة',
    details: 'أداء الفروض في أول وقتها مع ترديد التكبير المقيد والمطلق جهرًا للرجال ومسارعة طاعة للنساء.',
    status: 'pending',
    createdAt: new Date().toISOString()
  },
  {
    id: '3',
    title: 'خلوة التضرع والذكر من العصر إلى الغروب',
    details: 'التفرغ التام في هذه الساعات الذهبية الشريفة، واستقبال القبلة والإلحاح الشديد بالدعاء والاستغفار.',
    status: 'pending',
    createdAt: new Date().toISOString()
  },
  {
    id: '4',
    title: 'الصدقة والتفطير لشرف هذا اليوم العظيم',
    details: 'إخراج منفعة مالية لمستحق أو إفطار صائم لكسب عظيم أجر الصيام مضافاً إلى أجر الصدقة.',
    status: 'pending',
    createdAt: new Date().toISOString()
  },
  {
    id: '5',
    title: 'قراءة ورد مبارك من كتاب الله',
    details: 'تلاوة جزء على الأقل بنية التدبر والعفو والرحمة والقبول وتثبيت النفس.',
    status: 'pending',
    createdAt: new Date().toISOString()
  },
  {
    id: '6',
    title: 'صنائع المعروف وصلة رحم بالهاتف',
    details: 'الاتصال بالوالدين والأحباب وتهنئتهم بالعشر من ذي الحجة لكسب بركة القرب ومضاعفة الحسنات.',
    status: 'pending',
    createdAt: new Date().toISOString()
  }
];

export default function TasksSection({ tasks, setTasks }: TasksSectionProps) {
  // Modal State
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDetails, setFormDetails] = useState('');
  
  // Filter State
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed' | 'failed'>('all');

  // Load Tasks on Mount
  useEffect(() => {
    const saved = localStorage.getItem('arafah_tasks');
    if (saved) {
      try {
        setTasks(JSON.parse(saved));
      } catch (e) {
        setTasks(DEFAULT_TASKS);
      }
    } else {
      setTasks(DEFAULT_TASKS);
      localStorage.setItem('arafah_tasks', JSON.stringify(DEFAULT_TASKS));
    }
  }, [setTasks]);

  // Sync to localStorage as tasks change
  const updateTasksState = (newTasks: Task[]) => {
    setTasks(newTasks);
    localStorage.setItem('arafah_tasks', JSON.stringify(newTasks));
  };

  const openAddModal = () => {
    setEditingTask(null);
    setFormTitle('');
    setFormDetails('');
    setIsOpenModal(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setFormTitle(task.title);
    setFormDetails(task.details);
    setIsOpenModal(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    if (editingTask) {
      // Edit mode
      const updated = tasks.map(t => 
        t.id === editingTask.id 
          ? { ...t, title: formTitle.trim(), details: formDetails.trim() } 
          : t
      );
      updateTasksState(updated);
    } else {
      // Add mode
      const newTask: Task = {
        id: Date.now().toString(),
        title: formTitle.trim(),
        details: formDetails.trim(),
        status: 'pending',
        createdAt: new Date().toISOString()
      };
      updateTasksState([newTask, ...tasks]);
    }

    setIsOpenModal(false);
    setFormTitle('');
    setFormDetails('');
    setEditingTask(null);
  };

  const handleDeleteTask = (id: string) => {
    const remaining = tasks.filter(t => t.id !== id);
    updateTasksState(remaining);
  };

  const toggleStatus = (id: string, targetStatus: 'completed' | 'failed' | 'pending') => {
    const updated = tasks.map(t => {
      if (t.id === id) {
        const nextStatus = t.status === targetStatus ? 'pending' : targetStatus;
        return { ...t, status: nextStatus };
      }
      return t;
    });
    updateTasksState(updated);
  };

  // Filter computation
  const filteredTasks = tasks.filter(t => {
    if (filter === 'all') return true;
    return t.status === filter;
  });

  return (
    <div className="bg-white rounded-3xl p-6 shadow-md border border-[#e4e4e0] space-y-6">
      
      {/* List Header and Action Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2.5 h-6 bg-[#c5a880] rounded"></span>
          <h2 className="text-xl font-bold text-[#2e4a3f]">جدول أعمال ومنهاج اليوم</h2>
        </div>
        
        <button
          onClick={openAddModal}
          id="add-task-modal-btn"
          className="bg-[#2e4a3f] text-white px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-[#1f332b] flex items-center justify-center gap-1.5 transition-all shadow-md shadow-[#2e4a3f]/15 active:scale-97 cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#c5a880]" />
          إضافة مهمة مخصصة
        </button>
      </div>

      {/* Filter Toggles */}
      <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none" dir="rtl">
        <div className="text-xs text-gray-500 font-medium ml-1 flex items-center gap-1 shrink-0">
          <Filter className="w-3.5 h-3.5" />
          <span>تصفية المهام:</span>
        </div>
        
        <button
          onClick={() => setFilter('all')}
          id="filter-all-btn"
          className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
            filter === 'all'
              ? 'bg-[#2e4a3f] text-[#fbfbf8]'
              : 'bg-[#warm-gray] text-gray-600 hover:bg-gray-100'
          }`}
        >
          الكل ({tasks.length})
        </button>

        <button
          onClick={() => setFilter('pending')}
          id="filter-pending-btn"
          className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
            filter === 'pending'
              ? 'bg-[#c5a880]/20 text-[#2e4a3f] font-bold'
              : 'bg-[#warm-gray] text-gray-600 hover:bg-gray-100'
          }`}
        >
          قيد المتابعة ({tasks.filter(t => t.status === 'pending').length})
        </button>

        <button
          onClick={() => setFilter('completed')}
          id="filter-completed-btn"
          className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
            filter === 'completed'
              ? 'bg-green-100 text-green-800 font-bold'
              : 'bg-[#warm-gray] text-gray-600 hover:bg-gray-100'
          }`}
        >
          المنجزة ({tasks.filter(t => t.status === 'completed').length})
        </button>

        <button
          onClick={() => setFilter('failed')}
          id="filter-failed-btn"
          className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
            filter === 'failed'
              ? 'bg-red-50 text-red-700 font-bold'
              : 'bg-[#warm-gray] text-gray-600 hover:bg-gray-100'
          }`}
        >
          لم تنجز ({tasks.filter(t => t.status === 'failed').length})
        </button>
      </div>

      {/* Task List Rendering */}
      {filteredTasks.length === 0 ? (
        <div className="text-center py-10 bg-[#fbfbf8] rounded-2xl border border-[#e4e4e0] border-dashed">
          <ClipboardList className="w-10 h-10 text-gray-300 mx-auto mb-2" />
          <p className="text-sm text-gray-500 font-sans">لا توجد مهام مطابقة للتصفية الحالية.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filteredTasks.map((task) => {
            const isCompleted = task.status === 'completed';
            const isFailed = task.status === 'failed';

            return (
              <div
                key={task.id}
                className={`p-4 rounded-2xl border transition-all duration-200 flex items-start gap-3 justify-between group ${
                  isCompleted
                    ? 'bg-green-50/40 border-green-200/50 grayscale-20 opacity-80'
                    : isFailed
                    ? 'bg-red-50/30 border-red-100/50 opacity-70'
                    : 'bg-white border-gray-200 hover:border-[#c5a880]/30 hover:shadow-sm'
                }`}
              >
                {/* Check & Bullet Indicator */}
                <div className="mt-0.5 flex flex-col items-center">
                  <div className={`w-2.5 h-2.5 rounded-full ${
                    isCompleted 
                      ? 'bg-green-500' 
                      : isFailed 
                      ? 'bg-red-500' 
                      : 'bg-amber-400'
                  }`} />
                </div>

                {/* Info block */}
                <div className="flex-1 min-w-0 pr-1 space-y-1">
                  <h3 className={`text-sm font-bold tracking-tight text-[#2e4a3f] ${
                    isCompleted ? 'line-through text-gray-400 font-normal' : ''
                  }`}>
                    {task.title}
                  </h3>
                  <p className={`text-xs text-gray-500 font-sans leading-relaxed ${
                    isCompleted ? 'line-through text-gray-400' : ''
                  }`}>
                    {task.details}
                  </p>
                </div>

                {/* Quick Interactive Actions */}
                <div className="flex items-center gap-1 shrink-0">
                  {/* Mark COMPLETE status */}
                  <button
                    onClick={() => toggleStatus(task.id, 'completed')}
                    id={`complete-task-${task.id}`}
                    className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                      isCompleted
                        ? 'bg-green-500 border-green-500 text-white'
                        : 'bg-[#fbfbf8] border-gray-200 text-gray-400 hover:bg-green-50 hover:border-green-300 hover:text-green-600'
                    }`}
                    title="تحديد كاكتمل"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </button>

                  {/* Mark FAILED status */}
                  <button
                    onClick={() => toggleStatus(task.id, 'failed')}
                    id={`fail-task-${task.id}`}
                    className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                      isFailed
                        ? 'bg-red-500 border-red-500 text-white'
                        : 'bg-[#fbfbf8] border-gray-200 text-gray-400 hover:bg-red-50 hover:border-red-300 hover:text-red-500'
                    }`}
                    title="تحديد كلم ينجز"
                  >
                    <X className="w-3.5 h-3.5 stroke-[3]" />
                  </button>

                  <div className="w-[1px] h-5 bg-gray-100 mx-0.5" />

                  {/* Edit Task Custom Button */}
                  <button
                    onClick={() => openEditModal(task)}
                    id={`edit-task-${task.id}`}
                    className="w-7 h-7 rounded-lg bg-[#fbfbf8] border border-gray-200 text-gray-400 hover:bg-[#c5a880]/10 hover:text-[#b48e56] hover:border-[#c5a880]/30 flex items-center justify-center transition-colors cursor-pointer"
                    title="تعديل المهمة"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>

                  {/* Delete Task Button */}
                  <button
                    onClick={() => handleDeleteTask(task.id)}
                    id={`delete-task-${task.id}`}
                    className="w-7 h-7 rounded-lg bg-[#fbfbf8] border border-gray-200 text-gray-400 hover:bg-red-50 hover:border-red-200 hover:text-red-600 flex items-center justify-center transition-colors cursor-pointer"
                    title="حذف المهمة"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* COMPLIANT INLINE POPUP MODAL DIALOGUE */}
      {isOpenModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in font-sans">
          <div className="bg-white rounded-3xl p-6 shadow-xl max-w-md w-full border border-[#c5a880]/20 space-y-4">
            
            <div className="flex items-center gap-2 border-b border-gray-100 pb-2.5">
              <Calendar className="w-5 h-5 text-[#c5a880]" />
              <h3 className="text-base font-extrabold text-[#2e4a3f]">
                {editingTask ? 'تعديل تفاصيل المهمة' : 'إضافة مهمة تعبدية جديدة'}
              </h3>
            </div>

            <form onSubmit={handleSaveTask} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="task-title-input" className="block text-xs font-bold text-gray-700">العنوان الرئيسي</label>
                <input
                  type="text"
                  id="task-title-input"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="مثال: الاستغفار بالأسحار"
                  className="w-full bg-[#fbfbf8] border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-1 focus:ring-[#2e4a3f] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="task-desc-input" className="block text-xs font-bold text-gray-700">التفاصيل / المنهاج</label>
                <textarea
                  id="task-desc-input"
                  rows={3}
                  value={formDetails}
                  onChange={(e) => setFormDetails(e.target.value)}
                  placeholder="اكتب وصفاً لطريقة الأداء أو الأجر المتوقع..."
                  className="w-full bg-[#fbfbf8] border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-1 focus:ring-[#2e4a3f] focus:outline-none"
                />
              </div>

              {/* Form trigger buttons */}
              <div className="flex items-center gap-3 justify-end pt-3">
                <button
                  type="button"
                  id="modal-cancel-btn"
                  onClick={() => setIsOpenModal(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  إلغاء التراجع
                </button>
                
                <button
                  type="submit"
                  id="modal-submit-btn"
                  className="px-5 py-2 text-xs font-extrabold rounded-xl bg-[#2e4a3f] text-[#fbfbf8] hover:bg-[#1a2c25] transition-all shadow-md cursor-pointer"
                >
                  {editingTask ? 'حفظ التعديلات' : 'إضافة لجدول اليوم'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
