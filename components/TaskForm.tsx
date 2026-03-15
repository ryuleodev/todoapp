'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CATEGORIES } from '@/types';
import type { Task, TaskType } from '@/types';
import { createTask, updateTask } from '@/lib/api';

interface Props {
  initial?: Task;
}

export default function TaskForm({ initial }: Props) {
  const router  = useRouter();
  const editing = !!initial;

  const [title,      setTitle]      = useState(initial?.title      ?? '');
  const [type,       setType]       = useState<TaskType>(initial?.type ?? 'normal');
  const [category,   setCategory]   = useState(initial?.category   ?? '');
  const [note,       setNote]       = useState(initial?.note       ?? '');
  const [dueDate,    setDueDate]    = useState(initial?.dueDate?.slice(0, 16) ?? '');
  const [isRecur,    setIsRecur]    = useState(initial?.isRecurring ?? false);
  const [recurType,  setRecurType]  = useState<'daily' | 'weekly'>(
    initial?.recurRule?.startsWith('weekly') ? 'weekly' : 'daily'
  );
  const [recurTime,  setRecurTime]  = useState(() => {
    const r = initial?.recurRule ?? '';
    if (r.startsWith('daily:'))   return r.split(':')[1] ?? '09:00';
    if (r.startsWith('weekly:'))  return r.split(':')[2] ?? '09:00';
    return '09:00';
  });
  const [recurDay,   setRecurDay]   = useState(() => {
    const r = initial?.recurRule ?? '';
    if (r.startsWith('weekly:')) return Number(r.split(':')[1]) ?? 1;
    return 1;
  });
  const [stages,     setStages]     = useState<string[]>(
    initial?.stages?.map(s => s.name) ?? ['準備', '実行', '確認']
  );
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState('');

  const buildRecurRule = () => {
    if (!isRecur) return 'none';
    if (recurType === 'daily') return `daily:${recurTime}`;
    return `weekly:${recurDay}:${recurTime}`;
  };

  const handleSubmit = async () => {
    if (!title.trim()) return;
    setLoading(true);
    setError('');
    try {
      const body = {
        title: title.trim(),
        type,
        category,
        isRecurring: isRecur,
        recurRule: buildRecurRule(),
        note,
        dueDate: dueDate || null,
        stages: type === 'stage' ? stages.filter(s => s.trim()) : [],
      };
      if (editing) {
        await updateTask(initial!.id, body);
        router.push(`/tasks/${initial!.id}`);
      } else {
        const created = await createTask(body);
        router.push(`/tasks/${created.id}`);
      }
      router.refresh();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'エラーが発生しました');
    } finally {
      setLoading(false);
    }
  };

  const WEEK_DAYS = ['日', '月', '火', '水', '木', '金', '土'];

  return (
    <div className="flex flex-col gap-4 pb-8">
      {/* Title */}
      <div>
        <label className="block text-xs font-semibold text-[#888] mb-1.5 uppercase tracking-wide">タイトル *</label>
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="タスク名を入力"
          className="w-full border rounded-card px-4 py-3 text-sm outline-none focus:border-primary transition-colors"
          style={{ borderColor: '#E0E0E0', borderWidth: '0.5px' }}
        />
      </div>

      {/* Category */}
      <div>
        <label className="block text-xs font-semibold text-[#888] mb-1.5 uppercase tracking-wide">カテゴリ</label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(c => (
            <button
              key={c}
              onClick={() => setCategory(category === c ? '' : c)}
              className="px-3 py-1 rounded-pill text-xs font-medium border transition-all"
              style={{
                borderWidth: '0.5px',
                backgroundColor: category === c ? '#534AB7' : 'white',
                borderColor:     category === c ? '#534AB7' : '#E0E0E0',
                color:           category === c ? 'white'   : '#555',
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Type */}
      <div>
        <label className="block text-xs font-semibold text-[#888] mb-1.5 uppercase tracking-wide">タスク種別</label>
        <div className="flex gap-2">
          {(['normal', 'stage'] as const).map(t => (
            <button
              key={t}
              onClick={() => setType(t)}
              className="flex-1 py-2.5 rounded-card text-sm font-medium border transition-all"
              style={{
                borderWidth: '0.5px',
                backgroundColor: type === t ? '#534AB7' : 'white',
                borderColor:     type === t ? '#534AB7' : '#E0E0E0',
                color:           type === t ? 'white'   : '#555',
              }}
            >
              {t === 'normal' ? '通常タスク' : 'ステージタスク'}
            </button>
          ))}
        </div>
      </div>

      {/* Stages */}
      {type === 'stage' && (
        <div>
          <label className="block text-xs font-semibold text-[#888] mb-1.5 uppercase tracking-wide">ステージ</label>
          <div className="flex flex-col gap-2">
            {stages.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-xs text-[#888] w-5 text-right">{i + 1}.</span>
                <input
                  value={s}
                  onChange={e => setStages(stages.map((v, j) => j === i ? e.target.value : v))}
                  className="flex-1 border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary"
                  style={{ borderColor: '#E0E0E0', borderWidth: '0.5px' }}
                  placeholder={`ステージ ${i + 1}`}
                />
                <button
                  onClick={() => setStages(stages.filter((_, j) => j !== i))}
                  className="text-[#E24B4A] text-lg leading-none px-1"
                  aria-label="ステージを削除"
                >×</button>
              </div>
            ))}
            <button
              onClick={() => setStages([...stages, ''])}
              className="text-sm text-[#534AB7] font-medium py-2 border border-dashed rounded-lg"
              style={{ borderColor: '#534AB7' }}
            >
              + ステージを追加
            </button>
          </div>
        </div>
      )}

      {/* Due date */}
      <div>
        <label className="block text-xs font-semibold text-[#888] mb-1.5 uppercase tracking-wide">期限日時</label>
        <input
          type="datetime-local"
          value={dueDate}
          onChange={e => setDueDate(e.target.value)}
          className="w-full border rounded-card px-4 py-3 text-sm outline-none focus:border-primary"
          style={{ borderColor: '#E0E0E0', borderWidth: '0.5px' }}
        />
      </div>

      {/* Recurrence */}
      <div>
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <div
            onClick={() => setIsRecur(!isRecur)}
            className="w-10 h-6 rounded-full relative transition-colors"
            style={{ backgroundColor: isRecur ? '#534AB7' : '#E0E0E0' }}
          >
            <div
              className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform"
              style={{ left: isRecur ? '18px' : '2px' }}
            />
          </div>
          <span className="text-sm font-medium text-[#1a1a1a]">繰り返し設定</span>
        </label>

        {isRecur && (
          <div className="mt-3 p-3 rounded-card bg-[#EEEDFE] flex flex-col gap-3">
            <div className="flex gap-2">
              {(['daily', 'weekly'] as const).map(rt => (
                <button
                  key={rt}
                  onClick={() => setRecurType(rt)}
                  className="flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all"
                  style={{
                    backgroundColor: recurType === rt ? '#534AB7' : 'white',
                    color:           recurType === rt ? 'white'   : '#534AB7',
                  }}
                >
                  {rt === 'daily' ? '毎日' : '毎週'}
                </button>
              ))}
            </div>
            {recurType === 'weekly' && (
              <div className="flex gap-1 justify-between">
                {WEEK_DAYS.map((d, i) => (
                  <button
                    key={i}
                    onClick={() => setRecurDay(i)}
                    className="w-9 h-9 rounded-full text-xs font-semibold transition-all"
                    style={{
                      backgroundColor: recurDay === i ? '#534AB7' : 'white',
                      color:           recurDay === i ? 'white'   : '#534AB7',
                    }}
                  >{d}</button>
                ))}
              </div>
            )}
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#3C3489]">時刻</span>
              <input
                type="time"
                value={recurTime}
                onChange={e => setRecurTime(e.target.value)}
                className="border rounded-lg px-3 py-1.5 text-sm outline-none bg-white"
                style={{ borderColor: '#C5C2F0' }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Note */}
      <div>
        <label className="block text-xs font-semibold text-[#888] mb-1.5 uppercase tracking-wide">メモ</label>
        <textarea
          value={note}
          onChange={e => setNote(e.target.value)}
          rows={3}
          placeholder="メモを入力（任意）"
          className="w-full border rounded-card px-4 py-3 text-sm outline-none focus:border-primary resize-none"
          style={{ borderColor: '#E0E0E0', borderWidth: '0.5px' }}
        />
      </div>

      {error && <p className="text-xs text-[#E24B4A] text-center">{error}</p>}

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={!title.trim() || loading}
        className="w-full py-3.5 rounded-card text-white font-semibold text-sm transition-opacity"
        style={{ backgroundColor: '#534AB7', opacity: (!title.trim() || loading) ? 0.5 : 1 }}
      >
        {loading ? '保存中…' : editing ? '変更を保存' : 'タスクを追加'}
      </button>
    </div>
  );
}
