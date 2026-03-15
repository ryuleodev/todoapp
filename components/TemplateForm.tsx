'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CATEGORIES } from '@/types';
import type { TaskType } from '@/types';
import { createTemplate } from '@/lib/api';

export default function TemplateForm() {
  const router = useRouter();
  const [name,      setName]      = useState('');
  const [type,      setType]      = useState<TaskType>('normal');
  const [category,  setCategory]  = useState('');
  const [note,      setNote]      = useState('');
  const [recurType, setRecurType] = useState<'none' | 'daily' | 'weekly'>('none');
  const [recurTime, setRecurTime] = useState('09:00');
  const [recurDay,  setRecurDay]  = useState(1);
  const [stages,    setStages]    = useState<string[]>(['準備', '実行', '確認']);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState('');

  const buildRecurRule = () => {
    if (recurType === 'none')   return 'none';
    if (recurType === 'daily')  return `daily:${recurTime}`;
    return `weekly:${recurDay}:${recurTime}`;
  };

  const handleSubmit = async () => {
    if (!name.trim()) return;
    setLoading(true); setError('');
    try {
      await createTemplate({
        name: name.trim(), type, category, recurRule: buildRecurRule(), note,
        stages: type === 'stage' ? stages.filter(s => s.trim()) : [],
      });
      router.push('/templates');
      router.refresh();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'エラーが発生しました');
    } finally { setLoading(false); }
  };

  const WEEK_DAYS = ['日', '月', '火', '水', '木', '金', '土'];

  return (
    <div className="flex flex-col gap-4 pb-8">
      <div>
        <label className="block text-xs font-semibold text-[#888] mb-1.5 uppercase tracking-wide">テンプレート名 *</label>
        <input
          value={name} onChange={e => setName(e.target.value)}
          placeholder="テンプレート名を入力"
          className="w-full border rounded-card px-4 py-3 text-sm outline-none focus:border-primary"
          style={{ borderColor: '#E0E0E0', borderWidth: '0.5px' }}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#888] mb-1.5 uppercase tracking-wide">カテゴリ</label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCategory(category === c ? '' : c)}
              className="px-3 py-1 rounded-pill text-xs font-medium border transition-all"
              style={{
                borderWidth: '0.5px',
                backgroundColor: category === c ? '#534AB7' : 'white',
                borderColor:     category === c ? '#534AB7' : '#E0E0E0',
                color:           category === c ? 'white'   : '#555',
              }}>{c}</button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#888] mb-1.5 uppercase tracking-wide">タスク種別</label>
        <div className="flex gap-2">
          {(['normal', 'stage'] as const).map(t => (
            <button key={t} onClick={() => setType(t)}
              className="flex-1 py-2.5 rounded-card text-sm font-medium border transition-all"
              style={{
                borderWidth: '0.5px',
                backgroundColor: type === t ? '#534AB7' : 'white',
                borderColor:     type === t ? '#534AB7' : '#E0E0E0',
                color:           type === t ? 'white'   : '#555',
              }}>
              {t === 'normal' ? '通常タスク' : 'ステージタスク'}
            </button>
          ))}
        </div>
      </div>

      {type === 'stage' && (
        <div>
          <label className="block text-xs font-semibold text-[#888] mb-1.5 uppercase tracking-wide">ステージ</label>
          <div className="flex flex-col gap-2">
            {stages.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-xs text-[#888] w-5 text-right">{i + 1}.</span>
                <input value={s} onChange={e => setStages(stages.map((v, j) => j === i ? e.target.value : v))}
                  className="flex-1 border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary"
                  style={{ borderColor: '#E0E0E0', borderWidth: '0.5px' }} placeholder={`ステージ ${i + 1}`} />
                <button onClick={() => setStages(stages.filter((_, j) => j !== i))}
                  className="text-[#E24B4A] text-lg leading-none px-1" aria-label="削除">×</button>
              </div>
            ))}
            <button onClick={() => setStages([...stages, ''])}
              className="text-sm text-[#534AB7] font-medium py-2 border border-dashed rounded-lg"
              style={{ borderColor: '#534AB7' }}>+ ステージを追加</button>
          </div>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-[#888] mb-1.5 uppercase tracking-wide">繰り返し</label>
        <div className="flex gap-2 mb-3">
          {(['none', 'daily', 'weekly'] as const).map(rt => (
            <button key={rt} onClick={() => setRecurType(rt)}
              className="flex-1 py-2 rounded-lg text-xs font-semibold border transition-all"
              style={{
                borderWidth: '0.5px',
                backgroundColor: recurType === rt ? '#534AB7' : 'white',
                borderColor:     recurType === rt ? '#534AB7' : '#E0E0E0',
                color:           recurType === rt ? 'white'   : '#555',
              }}>
              {rt === 'none' ? 'なし' : rt === 'daily' ? '毎日' : '毎週'}
            </button>
          ))}
        </div>
        {recurType !== 'none' && (
          <div className="p-3 rounded-card bg-[#EEEDFE] flex flex-col gap-3">
            {recurType === 'weekly' && (
              <div className="flex gap-1 justify-between">
                {WEEK_DAYS.map((d, i) => (
                  <button key={i} onClick={() => setRecurDay(i)}
                    className="w-9 h-9 rounded-full text-xs font-semibold transition-all"
                    style={{ backgroundColor: recurDay === i ? '#534AB7' : 'white', color: recurDay === i ? 'white' : '#534AB7' }}>
                    {d}
                  </button>
                ))}
              </div>
            )}
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#3C3489]">時刻</span>
              <input type="time" value={recurTime} onChange={e => setRecurTime(e.target.value)}
                className="border rounded-lg px-3 py-1.5 text-sm outline-none bg-white"
                style={{ borderColor: '#C5C2F0' }} />
            </div>
          </div>
        )}
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#888] mb-1.5 uppercase tracking-wide">メモ</label>
        <textarea value={note} onChange={e => setNote(e.target.value)} rows={3}
          placeholder="メモを入力（任意）"
          className="w-full border rounded-card px-4 py-3 text-sm outline-none resize-none"
          style={{ borderColor: '#E0E0E0', borderWidth: '0.5px' }} />
      </div>

      {error && <p className="text-xs text-[#E24B4A] text-center">{error}</p>}

      <button onClick={handleSubmit} disabled={!name.trim() || loading}
        className="w-full py-3.5 rounded-card text-white font-semibold text-sm transition-opacity"
        style={{ backgroundColor: '#534AB7', opacity: (!name.trim() || loading) ? 0.5 : 1 }}>
        {loading ? '保存中…' : 'テンプレートを保存'}
      </button>
    </div>
  );
}
