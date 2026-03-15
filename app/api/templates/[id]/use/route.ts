import { NextRequest, NextResponse } from 'next/server';
import { getClient, rowToTask, rowToStage } from '@/lib/db';

export async function POST(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const db  = getClient();
    const tid = Number(params.id);

    const tmplRes   = await db.execute({ sql: 'SELECT * FROM templates WHERE id = ?', args: [tid] });
    if (!tmplRes.rows[0]) return NextResponse.json({ error: 'template not found' }, { status: 404 });
    const t = tmplRes.rows[0];

    const stagesRes = await db.execute({ sql: 'SELECT * FROM template_stages WHERE template_id = ? ORDER BY order_index', args: [tid] });

    const res = await db.execute({
      sql: `INSERT INTO tasks (title, type, category, is_recurring, recur_rule, note)
            VALUES (?, ?, ?, ?, ?, ?)`,
      args: [t.name, t.type, t.category, 0, t.recur_rule, t.note],
    });
    const taskId = Number(res.lastInsertRowid);

    for (const s of stagesRes.rows) {
      await db.execute({ sql: 'INSERT INTO stages (task_id, name, order_index) VALUES (?, ?, ?)', args: [taskId, s.name, s.order_index] });
    }

    const [task, stages] = await Promise.all([
      db.execute({ sql: 'SELECT * FROM tasks WHERE id = ?', args: [taskId] }),
      db.execute({ sql: 'SELECT * FROM stages WHERE task_id = ? ORDER BY order_index', args: [taskId] }),
    ]);
    return NextResponse.json(rowToTask(task.rows[0] as never, stages.rows.map(r => rowToStage(r as never))), { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
