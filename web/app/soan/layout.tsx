'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { RequireTeacher } from '@/components/Auth';

const TABS = [{ href: '/soan', label: 'Tổng quan' }, { href: '/soan/nhap-word', label: 'Nhập từ Word' }, { href: '/soan/kiem-tra', label: 'Kiểm tra' }, { href: '/soan/khoi', label: 'Khối lớp' }, { href: '/soan/ket-qua', label: 'Kết quả trận' }];

export default function SoanLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname() || '';
  return (
    <RequireTeacher>
      <div className="wrap" style={{ paddingTop: 8 }}>
        <nav className="tabs" aria-label="Khu soạn bài">
          {TABS.map(t => {
            const on = t.href === '/soan' ? path === '/soan' || path.startsWith('/soan/bai') : path.startsWith(t.href);
            return <Link key={t.href} href={t.href} aria-current={on ? 'page' : undefined}>{t.label}</Link>;
          })}
        </nav>
      </div>
      {children}
    </RequireTeacher>
  );
}
