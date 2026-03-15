import { NextRequest, NextResponse } from 'next/server';
import { getClient, initSchema, rowToTask, rowToStage } from '@/lib/db';

export async function GET() {
  try {
    await initSchema();
    const db = getClient();

    const tasksRes  = await db.execute('SELECT * FROM tasks ORDER BY created_at DESC');
    const stagesRes = await db.execute('SELECT * FROM stages ORDER BY order_index ASC');

    const stageMap: Record<number, ReturnType<typeof rowToStage>[]> = {};
    for (const r of stagesRes.rows) {
      const s = rowToStage(r as never);
      if (!stageMap[s.taskId]) stageMap[s.taskId] = [];
      stageMap[s.taskId].push(s);
    }

    const tasks = tasksRes.rows.map(r => rowToTask(r as never, stageMap[Number(r.id)] ?? []));
    return NextResponse.json(tasks);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await initSchema();
    const db = getClient();
    const { title, type = 'normal', category = '', isRecurring = false,
            recurRule = 'none', note = '', dueDate = null, stages = [] } = await req.json();

    if (!title) return NextResponse.json({ error: 'title required' }, { status: 400 });

    const res = await db.execute({
      sql: `INSERT INTO tasks (title, type, category, is_recurring, recur_rule, note, due_date)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [title, type, category, isRecurring ? 1 : 0, recurRule, note, dueDate],
    });
    const taskId = Number(res.lastInsertRowid);

    if (type === 'stage' && stages.length > 0) {
      for (let i = 0; i < stages.length; i++) {
        await db.execute({ sql: 'INSERT INTO stages (task_id, name, order_index) VALUES (?, ?, ?)', args: [taskId, stages[i], i] });
      }
    }

    const taskRes   = await db.execute({ sql: 'SELECT * FROM tasks WHERE id = ?', args: [taskId] });
    const stagesRes = await db.execute({ sql: 'SELECT * FROM stages WHERE task_id = ? ORDER BY order_index', args: [taskId] });
    return NextResponse.json(rowToTask(taskRes.rows[0] as never, stagesRes.rows.map(r => rowToStage(r as never))), { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
