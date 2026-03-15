import { NextRequest, NextResponse } from 'next/server';
import { getClient } from '@/lib/db';

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const db = getClient();
    await db.execute({ sql: 'DELETE FROM templates WHERE id = ?', args: [Number(params.id)] });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
