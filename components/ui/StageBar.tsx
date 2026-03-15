'use client';
import type { Stage } from '@/types';

export default function StageBar({ stages }: { stages: Stage[] }) {
  if (!stages.length) return null;
  const doneCount = stages.filter(s => s.isDone).length;
  const pct = Math.round((doneCount / stages.length) * 100);

  return (
    <div className="mt-2">
      <div className="flex gap-0.5 mb-1">
        {stages.map((s, i) => {
          const color = s.isDone
            ? '#1D9E75'
            : i === doneCount
            ? '#534AB7'
            : '#E0E0E0';
          return <div key={s.id} className="h-1 flex-1 rounded-full transition-all" style={{ backgroundColor: color }} />;
        })}
      </div>
      <div className="flex justify-between items-center">
        <span className="text-xs text-[#888]">
          {stages.map((s, i) => (
            <span key={s.id}>
              {i > 0 && <span className="mx-0.5 opacity-40">→</span>}
              <span style={{ color: s.isDone ? '#1D9E75' : i === doneCount ? '#534AB7' : '#bbb' }}>
                {s.name}
              </span>
            </span>
          ))}
        </span>
        <span className="text-xs font-semibold" style={{ color: pct === 100 ? '#1D9E75' : '#534AB7' }}>
          {pct}%
        </span>
      </div>
    </div>
  );
}
