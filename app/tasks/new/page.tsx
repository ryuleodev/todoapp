import Link from 'next/link';
import TaskForm from '@/components/TaskForm';

export default function NewTaskPage() {
  return (
    <>
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" aria-label="戻る" className="w-8 h-8 flex items-center justify-center rounded-full bg-white border" style={{ borderColor: '#E0E0E0', borderWidth: '0.5px' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M15 19L8 12L15 5" stroke="#1a1a1a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
        <h1 className="text-xl font-bold text-[#1a1a1a]">タスクを追加</h1>
      </div>
      <TaskForm />
    </>
  );
}
