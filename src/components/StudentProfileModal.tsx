import { FormEvent, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { StudentProfile } from '../types/lab';

interface StudentProfileModalProps {
  isOpen: boolean;
  profile: StudentProfile;
  onClose: () => void;
  onSave: (profile: StudentProfile) => void;
  onClearAllData: () => void;
}

export function StudentProfileModal({
  isOpen,
  profile,
  onClose,
  onSave,
  onClearAllData,
}: StudentProfileModalProps) {
  const [name, setName] = useState(profile.name);
  const [studentId, setStudentId] = useState(profile.studentId);
  const [className, setClassName] = useState(profile.className);
  const [confirmClear, setConfirmClear] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      name: name.trim(),
      studentId: studentId.trim(),
      className: className.trim(),
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-modal-title"
      className="fixed inset-0 z-50 bg-[#1A1C1B]/50 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white border border-[#1A1C1B] academic-double-rule w-full max-w-md p-6 sm:p-7 space-y-5 my-auto">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#D5CFC2]">
          <h2 id="student-modal-title" className="font-serif text-xl sm:text-2xl font-bold text-[#1A1C1B]">
            学生信息登记
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭学生信息窗口"
            className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-[#5A5E5C] hover:text-[#1A1C1B] hover:bg-[#F6F4EF] transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <p className="font-serif text-sm text-[#4A4F4D] leading-[1.75]">
          填写姓名、学号与班级后，将自动写入您的本地实验成绩单与导出的 CSV / 打印报告（所有数据仅保存在当前浏览器本地）。
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="student-name" className="block text-sm font-sans font-bold text-[#1A1C1B]">
              姓名
            </label>
            <input
              id="student-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例如：林同学"
              className="w-full px-3.5 py-2.5 min-h-[46px] text-base font-serif border border-[#A8A295] bg-[#FCFBF8] text-[#1A1C1B] focus:outline-1 focus:outline-[#0E4D45] focus:border-[#0E4D45]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="student-id" className="block text-sm font-sans font-bold text-[#1A1C1B]">
              学号
            </label>
            <input
              id="student-id"
              type="text"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              placeholder="例如：202441401001"
              className="w-full px-3.5 py-2.5 min-h-[46px] text-base font-serif tabular-nums border border-[#A8A295] bg-[#FCFBF8] text-[#1A1C1B] focus:outline-1 focus:outline-[#0E4D45] focus:border-[#0E4D45]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="student-class" className="block text-sm font-sans font-bold text-[#1A1C1B]">
              专业班级
            </label>
            <input
              id="student-class"
              type="text"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="例如：食品科学与工程 2401 班"
              className="w-full px-3.5 py-2.5 min-h-[46px] text-base font-serif border border-[#A8A295] bg-[#FCFBF8] text-[#1A1C1B] focus:outline-1 focus:outline-[#0E4D45] focus:border-[#0E4D45]"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 min-h-[44px] text-sm font-sans font-bold text-[#1A1C1B] bg-[#F6F4EF] hover:bg-[#EBE7DD] border border-[#C9C3B6] transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 min-h-[44px] text-sm font-sans font-bold text-white bg-[#0E4D45] hover:bg-[#09352F] border border-[#0E4D45] transition-colors"
            >
              保存信息
            </button>
          </div>
        </form>

        <div className="pt-4 border-t border-[#E2DDD2]">
          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 py-1.5 text-sm font-sans font-bold text-[#8E2420] hover:text-[#6B1A17]"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>清空本地所有实验得分与错题记录</span>
            </button>
          ) : (
            <div className="p-4 bg-[#FDF4F3] border border-[#DFB5B2] space-y-3">
              <p className="font-serif text-sm font-bold text-[#6B1A17] leading-relaxed">
                确认要清空全部 8 项实验得分与错题本吗？此操作不可撤销。
              </p>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClearAllData();
                    setName('');
                    setStudentId('');
                    setClassName('');
                    setConfirmClear(false);
                    onClose();
                  }}
                  className="px-4 py-2 min-h-[42px] text-sm font-sans font-bold text-white bg-[#8E2420] hover:bg-[#6B1A17] border border-[#8E2420]"
                >
                  确认清空
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-4 py-2 min-h-[42px] text-sm font-sans font-bold text-[#1A1C1B] bg-white border border-[#C9C3B6]"
                >
                  取消
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
