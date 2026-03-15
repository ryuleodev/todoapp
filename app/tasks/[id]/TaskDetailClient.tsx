'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { Task } from '@/types';
import CategoryBadge from '@/components/ui/CategoryBadge';
import { deleteTask, completeStage, toggleTask } from '@/lib/api';
import { formatDate, recurLabel, isOverdue, isDueSoon } from '@/lib/utils';

export default function TaskDetailClient({ task: initial }: { task: Task }) {
  const router            = useRouter();
  const [task, setTask]   = useState(initial);
  const [delConfirm, setDelConfirm] = useState(false);
  const [loading, setLoading]       = useState(false);

  const handleDelete = async () => {
    await deleteTask(task.id);
    router.push('/tasks');
    router.refresh();
  };

  const handleToggle = async () => {
    setLoading(true);
    try {
      const updated = await toggleTask(task.id);
      setTask(updated);
    } finally { setLoading(false); }
  };

  const handleCompleteStage = async (stageId: number) => {
    setLoading(true);
    try {
      const updated = await completeStage(stageId);
      setTask(updated);
    } finally { setLoading(false); }
  };

  const stages     = task.stages ?? [];
  const doneCount  = stages.filter(s => s.isDone).length;
  const currentIdx = stages.findIndex(s => !s.isDone);
  const overdue    = !task.isDone && isOverdue(task.dueDate);
  const dueSoon    = !task.isDone && !overdue && isDueSoon(task.dueDate);

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href="/tasks" aria-label="戻る"
            className="w-8 h-8 flex items-center justify-center rounded-full bg-white border"
            style={{ borderColor: '#E0E0E0', borderWidth: '0.5px' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M15 19L8 12L15 5" stroke="#1a1a1a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          <h1 className="text-lg font-bold text-[#1a1a1a]">タスク詳細</h1>
        </div>
        <Link href={`/tasks/${task.id}/edit`}
          className="px-3 py-1.5 rounded-pill text-xs font-semibold border"
          style={{ borderColor: '#534AB7', color: '#534AB7', borderWidth: '0.5px' }}>
          編集
        </Link>
      </div>

      {/* Task card */}
      <div className="bg-white rounded-card p-5 mb-4" style={{ border: '0.5px solid #E0E0E0' }}>
        <div className="flex items-start gap-3 mb-4">
          <div>
            <button
              onClick={handleToggle}
              disabled={loading}
              aria-label={task.isDone ? '元に戻す' : '完了にする'}
              className="w-[22px] h-[22px] rounded-full border flex items-center justify-center transition-all mt-0.5"
              style={{ backgroundColor: task.isDone ? '#1D9E75' : 'transparent', borderColor: task.isDone ? '#1D9E75' : '#CCC' }}
            >
              {task.isDone && (
                <svg width="12" height="9" viewBox="0 0 12 9" fill="none">
                  <path d="M1 4L4.5 7.5L11 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold mb-2"
              style={{ textDecoration: task.isDone ? 'line-through' : 'none', color: task.isDone ? '#888' : '#1a1a1a' }}>
              {task.title}
            </h2>
            <div className="flex flex-wrap gap-2">
              <CategoryBadge category={task.category} />
              {task.isRecurring && (
                <span className="text-xs px-2 py-0.5 rounded-pill bg-[#EEEDFE] text-[#3C3489]">
                  🔁 {recurLabel(task.recurRule)}
                </span>
              )}
              {task.isDone && (
                <span className="text-xs px-2 py-0.5 rounded-pill bg-[#E1F5EE] text-[#1D9E75]">✓ 完了</span>
              )}
            </div>
          </div>
        </div>

        {task.dueDate && (
          <div className="flex items-center gap-2 py-3 border-t" style={{ borderColor: '#F0F0F0' }}>
            <span className="text-sm" style={{ color: overdue ? '#E24B4A' : dueSoon ? '#D85A30' : '#888' }}>
              {overdue ? '⚠ 期限超過' : dueSoon ? '⏰ 期限間近' : '📅 期限'}
            </span>
            <span className="text-sm font-medium text-[#1a1a1a]">{formatDate(task.dueDate)}</span>
          </div>
        )}
      </div>

      {/* Stage timeline */}
      {task.type === 'stage' && stages.length > 0 && (
        <div className="bg-white rounded-card p-5 mb-4" style={{ border: '0.5px solid #E0E0E0' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[#1a1a1a]">ステージ進捗</h3>
            <span className="text-xs font-semibold text-[#534AB7]">{doneCount} / {stages.length}</span>
          </div>

          <div className="flex flex-col gap-3">
            {stages.map((stage, i) => {
              const isCurrent = i === currentIdx;
              const isDone    = stage.isDone;
              return (
                <div key={stage.id} className="flex items-center gap-3">
                  {/* dot */}
                  <div className="flex flex-col items-center">
                    <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: isDone ? '#1D9E75' : isCurrent ? '#534AB7' : '#E0E0E0' }}>
                      {isDone
                        ? <svg width="12" height="9" viewBox="0 0 12 9" fill="none"><path d="M1 4L4.5 7.5L11 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        : <span className="text-[10px] font-bold text-white">{i + 1}</span>
                      }
                    </div>
                    {i < stages.length - 1 && (
                      <div className="w-0.5 h-4 mt-1" style={{ backgroundColor: isDone ? '#1D9E75' : '#E0E0E0' }} />
                    )}
                  </div>
                  <div className="flex-1">
                    <span className="text-sm font-medium"
                      style={{ color: isDone ? '#1D9E75' : isCurrent ? '#534AB7' : '#888' }}>
                      {stage.name}
                    </span>
                    {isCurrent && !task.isDone && (
                      <button
                        onClick={() => handleCompleteStage(stage.id)}
                        disabled={loading}
                        className="ml-3 text-xs px-2.5 py-1 rounded-pill text-white font-semibold"
                        style={{ backgroundColor: '#534AB7', opacity: loading ? 0.5 : 1 }}
                      >
                        このステージを完了 →
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Note */}
      {task.note && (
        <div className="bg-white rounded-card p-5 mb-4" style={{ border: '0.5px solid #E0E0E0' }}>
          <h3 className="text-xs font-semibold text-[#888] mb-2 uppercase tracking-wide">メモ</h3>
          <p className="text-sm text-[#1a1a1a] whitespace-pre-wrap leading-relaxed">{task.note}</p>
        </div>
      )}

      {/* Delete */}
      <div className="mt-6">
        {!delConfirm
          ? <button onClick={() => setDelConfirm(true)}
              className="w-full py-3 rounded-card text-sm font-medium border"
              style={{ color: '#E24B4A', borderColor: '#E24B4A', borderWidth: '0.5px' }}>
              このタスクを削除
            </button>
          : <div className="p-4 rounded-card bg-[#FFF5F5] border" style={{ borderColor: '#E24B4A', borderWidth: '0.5px' }}>
              <p className="text-sm text-[#E24B4A] font-medium mb-3 text-center">本当に削除しますか？</p>
              <div className="flex gap-2">
                <button onClick={() => setDelConfirm(false)}
                  className="flex-1 py-2.5 rounded-card text-sm font-medium border"
                  style={{ borderColor: '#E0E0E0', borderWidth: '0.5px' }}>
                  キャンセル
                </button>
                <button onClick={handleDelete}
                  className="flex-1 py-2.5 rounded-card text-sm font-semibold text-white"
                  style={{ backgroundColor: '#E24B4A' }}>
                  削除する
                </button>
              </div>
            </div>
        }
      </div>
    </>
  );
}
