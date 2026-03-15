import { NextRequest, NextResponse } from 'next/server';
import { getClient, rowToTask, rowToStage } from '@/lib/db';

export async function PATCH(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const db = getClient();
    const id = Number(params.id);
    const cur = await db.execute({ sql: 'SELECT is_done FROM tasks WHERE id = ?', args: [id] });
    if (!cur.rows[0]) return NextResponse.json({ error: 'not found' }, { status: 404 });

    const newDone = (cur.rows[0].is_done === 1 || cur.rows[0].is_done === true) ? 0 : 1;
    await db.execute({ sql: 'UPDATE tasks SET is_done = ? WHERE id = ?', args: [newDone, id] });

    const [t, s] = await Promise.all([
      db.execute({ sql: 'SELECT * FROM tasks WHERE id = ?', args: [id] }),
      db.execute({ sql: 'SELECT * FROM stages WHERE task_id = ? ORDER BY order_index', args: [id] }),
    ]);
    return NextResponse.json(rowToTask(t.rows[0] as never, s.rows.map(r => rowToStage(r as never))));
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
