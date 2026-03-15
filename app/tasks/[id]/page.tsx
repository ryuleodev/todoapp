import { notFound } from 'next/navigation';
import { getClient, rowToTask, rowToStage } from '@/lib/db';
import TaskDetailClient from './TaskDetailClient';

export const dynamic = 'force-dynamic';

export default async function TaskDetailPage({ params }: { params: { id: string } }) {
  try {
    const db = getClient();
    const id = Number(params.id);
    const [t, s] = await Promise.all([
      db.execute({ sql: 'SELECT * FROM tasks WHERE id = ?', args: [id] }),
      db.execute({ sql: 'SELECT * FROM stages WHERE task_id = ? ORDER BY order_index', args: [id] }),
    ]);
    if (!t.rows[0]) return notFound();
    const task = rowToTask(t.rows[0] as never, s.rows.map(r => rowToStage(r as never)));
    return <TaskDetailClient task={task} />;
  } catch {
    return notFound();
  }
}
