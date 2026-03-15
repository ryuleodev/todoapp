'use client';
import { CATEGORY_STYLE } from '@/types';

export default function CategoryBadge({ category }: { category: string }) {
  if (!category) return null;
  const style = CATEGORY_STYLE[category] ?? { bg: '#F0F0F0', color: '#555' };
  return (
    <span
      className="inline-block px-2 py-0.5 text-xs font-medium rounded-pill"
      style={{ backgroundColor: style.bg, color: style.color }}
    >
      {category}
    </span>
  );
}
