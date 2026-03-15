'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Task } from '@/types';
import TaskCard from '@/components/ui/TaskCard';
import FAB from '@/components/ui/FAB';
import { toggleTask } from '@/lib/api';
import { isDueSoon, isOverdue } from '@/lib/utils';

export default function HomeClient({ initialTasks }: { initialTasks: Task[] }) {
  const router             = useRouter();
  const [tasks, setTasks]  = useState(initialTasks);

  const handleToggle = async (id: number) => {
    try {
      const updated = await toggleTask(id);
      setTasks(ts => ts.map(t => t.id === id ? updated : t));
    } catch { router.refresh(); }
  };

  const active   = tasks.filter(t => !t.isDone && !t.isRecurring);
  const recurring = tasks.filter(t => !t.isDone && t.isRecurring);
  const doneCnt  = tasks.filter(t => t.isDone).length;
  const soonCnt  = tasks.filter(t => !t.isDone && (isDueSoon(t.dueDate) || isOverdue(t.dueDate))).length;

  const today = new Date().toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });

  return (
    <>
      {/* Header */}
      <div className="mb-6">
        <p className="text-xs text-[#888] mb-0.5">{today}</p>
        <h1 className="text-2xl font-bold text-[#1a1a1a]">今日のタスク</h1>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <SummaryCard label="全タスク" value={tasks.length} color="#534AB7" bg="#EEEDFE" />
        <SummaryCard label="完了済み" value={doneCnt}     color="#1D9E75" bg="#E1F5EE" />
        <SummaryCard label="期限間近" value={soonCnt}     color="#D85A30" bg="#FEF0EA" />
      </div>

      {/* Active tasks */}
      <Section title="進行中" count={active.length} href="/tasks">
        {active.length === 0
          ? <EmptyState text="進行中のタスクはありません 🎉" />
          : active.slice(0, 5).map(t => <TaskCard key={t.id} task={t} onToggle={handleToggle} />)
        }
        {active.length > 5 && (
          <Link href="/tasks" className="block text-center text-sm text-[#534AB7] font-medium py-2">
            すべて見る ({active.length}件) →
          </Link>
        )}
      </Section>

      {/* Recurring tasks */}
      {recurring.length > 0 && (
        <Section title="繰り返しタスク" count={recurring.length} href="/tasks">
          {recurring.map(t => <TaskCard key={t.id} task={t} onToggle={handleToggle} />)}
        </Section>
      )}

      <FAB />
    </>
  );
}

function SummaryCard({ label, value, color, bg }: { label: string; value: number; color: string; bg: string }) {
  return (
    <div className="rounded-card p-3 text-center" style={{ backgroundColor: bg }}>
      <p className="text-2xl font-bold" style={{ color }}>{value}</p>
      <p className="text-xs mt-0.5" style={{ color }}>{label}</p>
    </div>
  );
}

function Section({ title, count, href, children }: { title: string; count: number; href: string; children: React.ReactNode }) {
  return (
    <section className="mb-6">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-[#1a1a1a]">
          {title}
          <span className="ml-1.5 text-xs font-normal text-[#888]">({count})</span>
        </h2>
        <Link href={href} className="text-xs text-[#534AB7] font-medium">すべて見る →</Link>
      </div>
      <div className="flex flex-col gap-2">{children}</div>
    </section>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="py-8 text-center rounded-card bg-white border" style={{ borderColor: '#E0E0E0', borderWidth: '0.5px' }}>
      <p className="text-sm text-[#888]">{text}</p>
    </div>
  );
}
