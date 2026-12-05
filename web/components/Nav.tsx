'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/', label: 'Trang chủ' },
  { href: '/mau', label: 'Mẫu trò chơi' },
  { href: '/kiem-tra', label: 'Kiểm tra' },
  { href: '/soan', label: 'Soạn bài' },
];

export default function Nav() {
  const path = usePathname() || '/';
  // màn hình chơi, dạy, in và tự luyện dùng toàn bộ màn hình
  if (['/play', '/day', '/in/', '/luyen', '/kiem-tra/'].some(p => path.startsWith(p))) return null;
  const active = (h: string) => (h === '/' ? path === '/' || path.startsWith('/k/') || path.startsWith('/b/') : path.startsWith(h));
  return (
    <header className="nav">
      <div className="wrap">
        <Link href="/" className="brand"><i aria-hidden="true" />English <b>Game Hub</b></Link>
        <nav aria-label="Điều hướng chính">
          {LINKS.map(l => <Link key={l.href} href={l.href} aria-current={active(l.href) ? 'page' : undefined}>{l.label}</Link>)}
        </nav>
      </div>
    </header>
  );
}
