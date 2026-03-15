'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Template } from '@/types';
import { CATEGORY_STYLE } from '@/types';
import { deleteTemplate, useTemplate } from '@/lib/api';
import { recurLabel } from '@/lib/utils';

export default function TemplatesClient({ initialTemplates }: { initialTemplates: Template[] }) {
  const router                          = useRouter();
  const [templates, setTemplates]       = useState(initialTemplates);
  const [loading, setLoading]           = useState<number | null>(null);

  const handleUse = async (id: number) => {
    setLoading(id);
    try {
      const task = await useTemplate(id);
      router.push(`/tasks/${task.id}`);
      router.refresh();
    } finally { setLoading(null); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('このテンプレートを削除しますか？')) return;
    await deleteTemplate(id);
    setTemplates(ts => ts.filter(t => t.id !== id));
  };

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#1a1a1a]">テンプレート</h1>
        <Link href="/templates/new"
          className="px-3 py-1.5 rounded-pill text-xs font-semibold text-white"
          style={{ backgroundColor: '#534AB7' }}>
          + 新規作成
        </Link>
      </div>

      {templates.length === 0
        ? (
          <div className="py-16 text-center">
            <p className="text-4xl mb-3">📋</p>
            <p className="text-sm text-[#888] mb-4">テンプレートがありません</p>
            <Link href="/templates/new"
              className="inline-block px-5 py-2.5 rounded-pill text-sm font-semibold text-white"
              style={{ backgroundColor: '#534AB7' }}>
              最初のテンプレートを作成
            </Link>
          </div>
        )
        : (
          <div className="flex flex-col gap-3">
            {templates.map(tmpl => {
              const catStyle = CATEGORY_STYLE[tmpl.category] ?? { bg: '#F0F0F0', color: '#555' };
              return (
                <div key={tmpl.id} className="bg-white rounded-card p-4"
                  style={{ border: '0.5px solid #E0E0E0' }}>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-[#1a1a1a] truncate">{tmpl.name}</h3>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {tmpl.category && (
                          <span className="text-xs px-2 py-0.5 rounded-pill font-medium"
                            style={{ backgroundColor: catStyle.bg, color: catStyle.color }}>
                            {tmpl.category}
                          </span>
                        )}
                        <span className="text-xs px-2 py-0.5 rounded-pill bg-[#F5F5F5] text-[#555]">
                          {tmpl.type === 'stage' ? 'ステージ' : '通常'}
                        </span>
                        {tmpl.recurRule !== 'none' && (
                          <span className="text-xs px-2 py-0.5 rounded-pill bg-[#EEEDFE] text-[#3C3489]">
                            🔁 {recurLabel(tmpl.recurRule)}
                          </span>
                        )}
                      </div>
                    </div>
                    <button onClick={() => handleDelete(tmpl.id)}
                      aria-label="テンプレートを削除"
                      className="text-[#CCC] hover:text-[#E24B4A] transition-colors text-lg leading-none p-1">×</button>
                  </div>

                  {tmpl.type === 'stage' && tmpl.stages && tmpl.stages.length > 0 && (
                    <p className="text-xs text-[#888] mb-3">
                      {tmpl.stages.map(s => s.name).join(' → ')}
                    </p>
                  )}

                  <button
                    onClick={() => handleUse(tmpl.id)}
                    disabled={loading === tmpl.id}
                    className="w-full py-2 rounded-lg text-sm font-semibold text-white transition-opacity"
                    style={{ backgroundColor: '#534AB7', opacity: loading === tmpl.id ? 0.5 : 1 }}
                  >
                    {loading === tmpl.id ? '作成中…' : 'このテンプレートから作成'}
                  </button>
                </div>
              );
            })}
          </div>
        )
      }
    </>
  );
}
