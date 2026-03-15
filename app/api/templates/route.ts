import { NextRequest, NextResponse } from 'next/server';
import { getClient, initSchema, rowToTemplate, rowToTemplateStage } from '@/lib/db';

export async function GET() {
  try {
    await initSchema();
    const db = getClient();
    const tmplRes   = await db.execute('SELECT * FROM templates ORDER BY id DESC');
    const stagesRes = await db.execute('SELECT * FROM template_stages ORDER BY order_index ASC');

    const stageMap: Record<number, ReturnType<typeof rowToTemplateStage>[]> = {};
    for (const r of stagesRes.rows) {
      const s = rowToTemplateStage(r as never);
      if (!stageMap[s.templateId]) stageMap[s.templateId] = [];
      stageMap[s.templateId].push(s);
    }
    return NextResponse.json(tmplRes.rows.map(r => rowToTemplate(r as never, stageMap[Number(r.id)] ?? [])));
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await initSchema();
    const db = getClient();
    const { name, type = 'normal', category = '', recurRule = 'none', note = '', stages = [] } = await req.json();
    if (!name) return NextResponse.json({ error: 'name required' }, { status: 400 });

    const res = await db.execute({
      sql: 'INSERT INTO templates (name, type, category, recur_rule, note) VALUES (?, ?, ?, ?, ?)',
      args: [name, type, category, recurRule, note],
    });
    const tid = Number(res.lastInsertRowid);
    for (let i = 0; i < stages.length; i++) {
      await db.execute({ sql: 'INSERT INTO template_stages (template_id, name, order_index) VALUES (?, ?, ?)', args: [tid, stages[i], i] });
    }
    const t  = await db.execute({ sql: 'SELECT * FROM templates WHERE id = ?', args: [tid] });
    const ts = await db.execute({ sql: 'SELECT * FROM template_stages WHERE template_id = ? ORDER BY order_index', args: [tid] });
    return NextResponse.json(rowToTemplate(t.rows[0] as never, ts.rows.map(r => rowToTemplateStage(r as never))), { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
