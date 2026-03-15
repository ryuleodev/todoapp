'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV = [
  { href: '/',           label: 'ホーム',       icon: HomeIcon },
  { href: '/tasks',      label: 'タスク',        icon: ListIcon },
  { href: '/templates',  label: 'テンプレート',   icon: TemplateIcon },
];

export default function BottomNav() {
  const path = usePathname();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#E0E0E0]">
      <div className="max-w-app mx-auto flex">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = path === href || (href !== '/' && path.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className="flex-1 flex flex-col items-center justify-center py-2 gap-0.5 transition-colors"
              style={{ color: active ? '#534AB7' : '#888' }}
            >
              <Icon active={active} />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function HomeIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M3 12L12 4L21 12V21H15V15H9V21H3V12Z"
        stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} strokeLinejoin="round"
        fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.12 : 0} />
    </svg>
  );
}

function ListIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="5" width="18" height="2.5" rx="1.25" fill="currentColor" opacity={active ? 1 : 0.5} />
      <rect x="3" y="10.75" width="18" height="2.5" rx="1.25" fill="currentColor" opacity={active ? 1 : 0.5} />
      <rect x="3" y="16.5" width="12" height="2.5" rx="1.25" fill="currentColor" opacity={active ? 1 : 0.5} />
    </svg>
  );
}

function TemplateIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="8" height="8" rx="2" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8}
        fill={active ? 'currentColor' : 'none'} fillOpacity={0.12} />
      <rect x="13" y="3" width="8" height="8" rx="2" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8}
        fill={active ? 'currentColor' : 'none'} fillOpacity={0.12} />
      <rect x="3" y="13" width="8" height="8" rx="2" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8}
        fill={active ? 'currentColor' : 'none'} fillOpacity={0.12} />
      <rect x="13" y="13" width="8" height="8" rx="2" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8}
        fill={active ? 'currentColor' : 'none'} fillOpacity={0.12} />
    </svg>
  );
}
