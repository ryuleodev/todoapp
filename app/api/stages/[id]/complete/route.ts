import { NextRequest, NextResponse } from 'next/server';
import { getClient, rowToTask, rowToStage } from '@/lib/db';

export async function POST(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const db      = getClient();
    const stageId = Number(params.id);

    const stageRes = await db.execute({ sql: 'SELECT * FROM stages WHERE id = ?', args: [stageId] });
    if (!stageRes.rows[0]) return NextResponse.json({ error: 'not found' }, { status: 404 });
    const stage = stageRes.rows[0];
    const taskId = Number(stage.task_id);

    // Must be the first undone stage
    const firstUndone = await db.execute({
      sql: 'SELECT * FROM stages WHERE task_id = ? AND is_done = 0 ORDER BY order_index LIMIT 1',
      args: [taskId],
    });
    if (!firstUndone.rows[0] || Number(firstUndone.rows[0].id) !== stageId) {
      return NextResponse.json({ error: 'not current stage' }, { status: 400 });
    }

    await db.execute({ sql: 'UPDATE stages SET is_done = 1 WHERE id = ?', args: [stageId] });

    // If all stages done → mark task done
    const remaining = await db.execute({
      sql: 'SELECT COUNT(*) as c FROM stages WHERE task_id = ? AND is_done = 0',
      args: [taskId],
    });
    if (Number(remaining.rows[0].c) === 0) {
      await db.execute({ sql: 'UPDATE tasks SET is_done = 1 WHERE id = ?', args: [taskId] });
    }

    const [t, s] = await Promise.all([
      db.execute({ sql: 'SELECT * FROM tasks WHERE id = ?', args: [taskId] }),
      db.execute({ sql: 'SELECT * FROM stages WHERE task_id = ? ORDER BY order_index', args: [taskId] }),
    ]);
    return NextResponse.json(rowToTask(t.rows[0] as never, s.rows.map(r => rowToStage(r as never))));
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
