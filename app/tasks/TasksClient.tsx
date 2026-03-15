'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Task } from '@/types';
import { CATEGORIES } from '@/types';
import TaskCard from '@/components/ui/TaskCard';
import FAB from '@/components/ui/FAB';
import { toggleTask } from '@/lib/api';

type Status = 'active' | 'all' | 'done';

export default function TasksClient({ initialTasks }: { initialTasks: Task[] }) {
  const router            = useRouter();
  const [tasks, setTasks] = useState(initialTasks);
  const [status, setStatus] = useState<Status>('active');
  const [cat,    setCat]    = useState('');

  const handleToggle = async (id: number) => {
    try {
      const updated = await toggleTask(id);
      setTasks(ts => ts.map(t => t.id === id ? updated : t));
    } catch { router.refresh(); }
  };

  const filtered = tasks
    .filter(t => status === 'all' ? true : status === 'done' ? t.isDone : !t.isDone)
    .filter(t => !cat || t.category === cat);

  const STATUS_TABS: { key: Status; label: string }[] = [
    { key: 'active', label: '進行中' },
    { key: 'all',    label: 'すべて' },
    { key: 'done',   label: '完了済み' },
  ];

  return (
    <>
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-[#1a1a1a]">タスク一覧</h1>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 p-1 bg-white rounded-card mb-4" style={{ border: '0.5px solid #E0E0E0' }}>
        {STATUS_TABS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setStatus(key)}
            className="flex-1 py-2 rounded-lg text-xs font-semibold transition-all"
            style={{
              backgroundColor: status === key ? '#534AB7' : 'transparent',
              color:           status === key ? 'white'   : '#888',
            }}
          >{label}</button>
        ))}
      </div>

      {/* Category filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
        <FilterChip label="すべて" active={!cat} onClick={() => setCat('')} />
        {CATEGORIES.map(c => <FilterChip key={c} label={c} active={cat === c} onClick={() => setCat(cat === c ? '' : c)} />)}
      </div>

      {/* Task list */}
      <div className="flex flex-col gap-2">
        {filtered.length === 0
          ? <div className="py-12 text-center"><p className="text-sm text-[#888]">タスクがありません</p></div>
          : filtered.map(t => <TaskCard key={t.id} task={t} onToggle={handleToggle} />)
        }
      </div>

      <FAB />
    </>
  );
}

function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex-shrink-0 px-3 py-1 rounded-pill text-xs font-medium border transition-all"
      style={{
        borderWidth: '0.5px',
        backgroundColor: active ? '#534AB7' : 'white',
        borderColor:     active ? '#534AB7' : '#E0E0E0',
        color:           active ? 'white'   : '#555',
      }}
    >{label}</button>
  );
}
