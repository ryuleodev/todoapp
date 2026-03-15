import { notFound } from 'next/navigation';
import { getClient, rowToTask, rowToStage } from '@/lib/db';
import Link from 'next/link';
import TaskForm from '@/components/TaskForm';

export const dynamic = 'force-dynamic';

export default async function EditTaskPage({ params }: { params: { id: string } }) {
  try {
    const db = getClient();
    const id = Number(params.id);
    const [t, s] = await Promise.all([
      db.execute({ sql: 'SELECT * FROM tasks WHERE id = ?', args: [id] }),
      db.execute({ sql: 'SELECT * FROM stages WHERE task_id = ? ORDER BY order_index', args: [id] }),
    ]);
    if (!t.rows[0]) return notFound();
    const task = rowToTask(t.rows[0] as never, s.rows.map(r => rowToStage(r as never)));

    return (
      <>
        <div className="flex items-center gap-3 mb-6">
          <Link href={`/tasks/${id}`} aria-label="戻る"
            className="w-8 h-8 flex items-center justify-center rounded-full bg-white border"
            style={{ borderColor: '#E0E0E0', borderWidth: '0.5px' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M15 19L8 12L15 5" stroke="#1a1a1a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          <h1 className="text-xl font-bold text-[#1a1a1a]">タスクを編集</h1>
        </div>
        <TaskForm initial={task} />
      </>
    );
  } catch {
    return notFound();
  }
}
