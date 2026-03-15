export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('ja-JP', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function isDueSoon(iso: string | null | undefined): boolean {
  if (!iso) return false;
  const diff = new Date(iso).getTime() - Date.now();
  return diff > 0 && diff < 24 * 60 * 60 * 1000;
}

export function isOverdue(iso: string | null | undefined): boolean {
  if (!iso) return false;
  return new Date(iso).getTime() < Date.now();
}

export function parseRecurRule(rule: string): { type: 'none' | 'daily' | 'weekly'; time?: string; weekday?: number } {
  if (!rule || rule === 'none') return { type: 'none' };
  if (rule.startsWith('daily:')) {
    const [, time] = rule.split(':');
    return { type: 'daily', time };
  }
  if (rule.startsWith('weekly:')) {
    const parts = rule.split(':');
    return { type: 'weekly', weekday: Number(parts[1]), time: parts[2] };
  }
  return { type: 'none' };
}

export function recurLabel(rule: string): string {
  const r = parseRecurRule(rule);
  if (r.type === 'none') return '';
  if (r.type === 'daily') return `毎日 ${r.time}`;
  const days = ['日', '月', '火', '水', '木', '金', '土'];
  return `毎週${days[r.weekday ?? 0]} ${r.time}`;
}

export function stageProgress(stages: { isDone: boolean }[]): number {
  if (!stages.length) return 0;
  return Math.round((stages.filter(s => s.isDone).length / stages.length) * 100);
}
