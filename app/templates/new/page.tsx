import Link from 'next/link';
import TemplateForm from '@/components/TemplateForm';

export default function NewTemplatePage() {
  return (
    <>
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/templates"
          aria-label="戻る"
          className="w-8 h-8 flex items-center justify-center rounded-full bg-white border"
          style={{ borderColor: '#E0E0E0', borderWidth: '0.5px' }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M15 19L8 12L15 5" stroke="#1a1a1a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
        <h1 className="text-xl font-bold text-[#1a1a1a]">テンプレートを作成</h1>
      </div>
      <TemplateForm />
    </>
  );
}
