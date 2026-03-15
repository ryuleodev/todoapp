import { NextRequest, NextResponse } from 'next/server';
import { getClient, rowToTask, rowToStage } from '@/lib/db';

type Ctx = { params: { id: string } };

async function getTaskWithStages(db: ReturnType<typeof getClient>, id: number) {
  const [t, s] = await Promise.all([
    db.execute({ sql: 'SELECT * FROM tasks WHERE id = ?', args: [id] }),
    db.execute({ sql: 'SELECT * FROM stages WHERE task_id = ? ORDER BY order_index', args: [id] }),
  ]);
  if (!t.rows[0]) return null;
  return rowToTask(t.rows[0] as never, s.rows.map(r => rowToStage(r as never)));
}

export async function GET(_: NextRequest, { params }: Ctx) {
  try {
    const db   = getClient();
    const task = await getTaskWithStages(db, Number(params.id));
    if (!task) return NextResponse.json({ error: 'not found' }, { status: 404 });
    return NextResponse.json(task);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: Ctx) {
  try {
    const db = getClient();
    const id = Number(params.id);
    const { title, type, category, isRecurring, recurRule, note, dueDate, stages } = await req.json();

    await db.execute({
      sql: `UPDATE tasks SET title=?, type=?, category=?, is_recurring=?, recur_rule=?, note=?, due_date=? WHERE id=?`,
      args: [title, type, category, isRecurring ? 1 : 0, recurRule, note, dueDate, id],
    });

    if (type === 'stage') {
      await db.execute({ sql: 'DELETE FROM stages WHERE task_id = ?', args: [id] });
      for (let i = 0; i < (stages ?? []).length; i++) {
        await db.execute({ sql: 'INSERT INTO stages (task_id, name, order_index) VALUES (?, ?, ?)', args: [id, stages[i], i] });
      }
    }

    const task = await getTaskWithStages(db, id);
    return NextResponse.json(task);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function DELETE(_: NextRequest, { params }: Ctx) {
  try {
    const db = getClient();
    await db.execute({ sql: 'DELETE FROM tasks WHERE id = ?', args: [Number(params.id)] });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
