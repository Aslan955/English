'use client';
import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { sb, configured } from '@/lib/supabase';
import { Msg, NotConfigured } from './ui';

/** Phiên đăng nhập hiện tại; undefined = đang kiểm tra */
export function useSession() {
  const [s, setS] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    if (!configured) { setS(null); return; }
    sb.auth.getSession().then(({ data }) => setS(data.session));
    const { data } = sb.auth.onAuthStateChange((_e, session) => setS(session));
    return () => data.subscription.unsubscribe();
  }, []);
  return s;
}

/** Bọc khu soạn bài: chưa đăng nhập thì hiện form đăng nhập */
export function RequireTeacher({ children }: { children: React.ReactNode }) {
  const session = useSession();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [msg, setMsg] = useState<{ t: string; k?: 'ok' | 'err' }>({ t: '' });
  if (!configured) return <main className="wrap page"><NotConfigured /></main>;
  if (session === undefined) return <main className="wrap page"><p className="muted">Đang kiểm tra đăng nhập…</p></main>;
  if (!session) return (
    <main className="wrap page">
      <form className="card stack" style={{ maxWidth: 420 }} onSubmit={async e => {
        e.preventDefault(); setMsg({ t: 'Đang đăng nhập…' });
        const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password: pw });
        setMsg(error ? { t: 'Đăng nhập không thành công: ' + error.message, k: 'err' } : { t: '' });
      }}>
        <h2>Đăng nhập giáo viên</h2>
        <label className="f">Email<input className="in" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label className="f">Mật khẩu<input className="in" type="password" autoComplete="current-password" required value={pw} onChange={e => setPw(e.target.value)} /></label>
        <button className="btn" type="submit">Đăng nhập</button>
        <Msg text={msg.t} kind={msg.k} />
      </form>
    </main>
  );
  return (
    <>
      <div className="wrap" style={{ paddingTop: 12 }}>
        <div className="row small muted" style={{ justifyContent: 'flex-end' }}>
          <span>{session.user.email}</span>
          <button className="btn ghost small" onClick={() => sb.auth.signOut()}>Đăng xuất</button>
        </div>
      </div>
      {children}
    </>
  );
}
