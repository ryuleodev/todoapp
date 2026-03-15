'use client';

interface Props {
  done: boolean;
  onClick: () => void;
  disabled?: boolean;
}

export default function CheckButton({ done, onClick, disabled }: Props) {
  return (
    <button
      onClick={e => { e.preventDefault(); e.stopPropagation(); onClick(); }}
      disabled={disabled}
      aria-label={done ? '完了済み・元に戻す' : '完了にする'}
      className="flex-shrink-0 w-[22px] h-[22px] rounded-full border transition-all duration-200 flex items-center justify-center"
      style={{
        backgroundColor: done ? '#1D9E75' : 'transparent',
        borderColor: done ? '#1D9E75' : '#CCCCCC',
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {done && (
        <svg width="12" height="9" viewBox="0 0 12 9" fill="none">
          <path d="M1 4L4.5 7.5L11 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  );
}
