import { getClient, initSchema, rowToTask, rowToStage } from '@/lib/db';
import HomeClient from './HomeClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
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
    return <HomeClient initialTasks={tasks} />;
  } catch {
    return <HomeClient initialTasks={[]} />;
  }
}
