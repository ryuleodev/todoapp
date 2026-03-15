'use client';
import Link from 'next/link';

export default function FAB() {
  return (
    <Link
      href="/tasks/new"
      aria-label="タスクを追加"
      className="fixed bottom-[72px] right-4 w-[52px] h-[52px] rounded-full flex items-center justify-center shadow-lg z-50 transition-transform active:scale-95"
      style={{ backgroundColor: '#534AB7' }}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M12 5V19M5 12H19" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    </Link>
  );
}
