'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Session } from '@supabase/supabase-js';
import { sb, configured } from '@/lib/supabase';
import { NotConfigured } from './ui';
import { Icon } from './Icon';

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

const EMAIL_KEY = 'gv-email';

/** Đổi thông báo lỗi tiếng Anh của Supabase sang lời dễ hiểu */
function viError(m: string) {
  const s = m.toLowerCase();
  if (s.includes('invalid login')) return 'Sai email hoặc mật khẩu. Thầy/cô kiểm tra lại giúp nhé.';
  if (s.includes('not confirmed')) return 'Tài khoản chưa được xác nhận. Vào Supabase → Authentication → Users để xác nhận.';
  if (s.includes('rate limit') || s.includes('too many')) return 'Thử quá nhiều lần. Đợi một phút rồi đăng nhập lại.';
  if (s.includes('fetch') || s.includes('network')) return 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.';
  return 'Đăng nhập không thành công: ' + m;
}

function LoginScreen() {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [caps, setCaps] = useState(false);

  useEffect(() => {
    try { const e = localStorage.getItem(EMAIL_KEY); if (e) setEmail(e); } catch { /* bỏ qua */ }
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setErr('');
    const mail = email.trim().toLowerCase();
    const { error } = await sb.auth.signInWithPassword({ email: mail, password: pw });
    if (error) { setErr(viError(error.message)); setBusy(false); return; }
    try { if (remember) localStorage.setItem(EMAIL_KEY, mail); else localStorage.removeItem(EMAIL_KEY); } catch { /* bỏ qua */ }
  }

  return (
    <main className="login">
      <div className="login-card">
        <section className="login-side">
          <span className="login-logo"><i /></span>
          <h2>Khu soạn bài</h2>
          <p>Dành riêng cho giáo viên. Học sinh không cần đăng nhập để chơi.</p>
          <ul>
            <li><Icon name="book" size={18} /> Soạn từ vựng và câu hỏi A–D</li>
            <li><Icon name="plan" size={18} /> Giáo án 45 phút, dạy theo từng bước</li>
            <li><Icon name="print" size={18} /> In phiếu, thẻ từ; chia sẻ QR tự luyện</li>
          </ul>
        </section>

        <form className="login-form" onSubmit={submit} noValidate={false}>
          <div>
            <h1>Chào thầy/cô!</h1>
            <p className="muted">Đăng nhập để vào khu soạn bài.</p>
          </div>

          <label className="f">Email
            <span className="in-ico">
              <Icon name="mail" size={18} />
              <input className="in" type="email" autoComplete="username" inputMode="email" required autoFocus={!email}
                placeholder="ten@truong.edu.vn" value={email} onChange={e => { setEmail(e.target.value); setErr(''); }} />
            </span>
          </label>

          <label className="f">Mật khẩu
            <span className="in-ico">
              <Icon name="lock" size={18} />
              <input className="in" type={show ? 'text' : 'password'} autoComplete="current-password" required autoFocus={!!email}
                placeholder="Nhập mật khẩu" value={pw}
                onChange={e => { setPw(e.target.value); setErr(''); }}
                onKeyUp={e => setCaps(e.getModifierState?.('CapsLock') ?? false)} />
              <button type="button" className="eye" onClick={() => setShow(v => !v)}
                aria-label={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} aria-pressed={show}>
                <Icon name={show ? 'eyeoff' : 'eye'} size={18} />
              </button>
            </span>
          </label>
          {caps && <p className="login-hint">Đang bật Caps Lock.</p>}

          <label className="login-remember">
            <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} />
            Nhớ email trên máy này
          </label>

          {err && <p className="login-err" role="alert">{err}</p>}

          <button className="btn login-btn" type="submit" disabled={busy || !email.trim() || !pw}>
            {busy ? <><span className="spin" aria-hidden="true" /> Đang đăng nhập…</> : 'Đăng nhập'}
          </button>

          <p className="login-foot small muted">
            Quên mật khẩu? Đặt lại trong Supabase → Authentication → Users.
          </p>
          <Link className="login-back small" href="/"><Icon name="home" size={16} /> Về trang chủ, chơi không cần đăng nhập</Link>
        </form>
      </div>
    </main>
  );
}

/** Bọc khu soạn bài: chưa đăng nhập thì hiện màn hình đăng nhập */
export function RequireTeacher({ children }: { children: React.ReactNode }) {
  const session = useSession();
  if (!configured) return <main className="wrap page"><NotConfigured /></main>;
  if (session === undefined) return (
    <main className="login"><p className="muted row"><span className="spin dark" aria-hidden="true" /> Đang kiểm tra đăng nhập…</p></main>
  );
  if (!session) return <LoginScreen />;
  const mail = session.user.email || '';
  return (
    <>
      <div className="wrap" style={{ paddingTop: 12 }}>
        <div className="userbar">
          <span className="avatar" aria-hidden="true">{(mail[0] || 'G').toUpperCase()}</span>
          <span className="small"><span className="muted">Giáo viên · </span>{mail}</span>
          <button className="btn ghost small" onClick={() => sb.auth.signOut()}><Icon name="logout" size={16} /> Đăng xuất</button>
        </div>
      </div>
      {children}
    </>
  );
}
