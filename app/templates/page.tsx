import { getClient, initSchema, rowToTemplate, rowToTemplateStage } from '@/lib/db';
import TemplatesClient from './TemplatesClient';

export const dynamic = 'force-dynamic';

export default async function TemplatesPage() {
  try {
    await initSchema();
    const db = getClient();
    const tmplRes   = await db.execute('SELECT * FROM templates ORDER BY id DESC');
    const stagesRes = await db.execute('SELECT * FROM template_stages ORDER BY order_index');

    const stageMap: Record<number, ReturnType<typeof rowToTemplateStage>[]> = {};
    for (const r of stagesRes.rows) {
      const s = rowToTemplateStage(r as never);
      if (!stageMap[s.templateId]) stageMap[s.templateId] = [];
      stageMap[s.templateId].push(s);
    }
    const templates = tmplRes.rows.map(r => rowToTemplate(r as never, stageMap[Number(r.id)] ?? []));
    return <TemplatesClient initialTemplates={templates} />;
  } catch {
    return <TemplatesClient initialTemplates={[]} />;
  }
}
