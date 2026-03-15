'use client';
import Link from 'next/link';
import type { Task } from '@/types';
import CategoryBadge from './CategoryBadge';
import StageBar from './StageBar';
import CheckButton from './CheckButton';
import { formatDate, isDueSoon, isOverdue, recurLabel } from '@/lib/utils';

interface Props {
  task: Task;
  onToggle: (id: number) => void;
}

export default function TaskCard({ task, onToggle }: Props) {
  const due      = task.dueDate;
  const overdue  = !task.isDone && isOverdue(due);
  const dueSoon  = !task.isDone && !overdue && isDueSoon(due);

  return (
    <div
      className="relative bg-white rounded-card border transition-opacity duration-200"
      style={{
        borderColor: '#E0E0E0',
        borderWidth: '0.5px',
        opacity: task.isDone ? 0.6 : 1,
      }}
    >
      <Link href={`/tasks/${task.id}`} className="block p-4">
        <div className="flex items-start gap-3">
          <div className="pt-0.5">
            <CheckButton done={task.isDone} onClick={() => onToggle(task.id)} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span
                className="font-medium text-sm leading-snug"
                style={{
                  color: task.isDone ? '#888' : '#1a1a1a',
                  textDecoration: task.isDone ? 'line-through' : 'none',
                }}
              >
                {task.title}
              </span>
              <CategoryBadge category={task.category} />
              {task.isRecurring && (
                <span className="text-xs px-1.5 py-0.5 rounded-pill bg-[#EEEDFE] text-[#3C3489]">
                  🔁 {recurLabel(task.recurRule)}
                </span>
              )}
            </div>

            {due && (
              <p
                className="text-xs mb-1"
                style={{ color: overdue ? '#E24B4A' : dueSoon ? '#D85A30' : '#888' }}
              >
                {overdue ? '⚠ 期限超過: ' : dueSoon ? '⏰ 期限間近: ' : '📅 '}
                {formatDate(due)}
              </p>
            )}

            {task.type === 'stage' && task.stages && task.stages.length > 0 && (
              <StageBar stages={task.stages} />
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}
