'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { sb, must, configured } from '@/lib/supabase';
import { useLoad } from '@/lib/useLoad';
import { fmtDate } from '@/lib/util';
import type { Game, Grade, Lesson, Session, Template, Vocab } from '@/lib/types';
import { Loading, Msg, NotConfigured, RulesDialog } from '@/components/ui';
import { useSession } from '@/components/Auth';

export default function LessonPage() {
  const { id } = useParams<{ id: string }>();
  const session = useSession();
  const { data, error, reload } = useLoad(async () => {
    const lesson = await must(sb.from('lessons').select('*').eq('id', id).maybeSingle()) as Lesson | null;
    if (!lesson) return { missing: true as const };
    const [grade, games, templates, vocab, qcount, sessions] = await Promise.all([
      lesson.grade_id ? must(sb.from('grades').select('*').eq('id', lesson.grade_id).maybeSingle()) : Promise.resolve(null),
      must(sb.from('games').select('*').eq('lesson_id', id).order('created_at')),
      must(sb.from('game_templates').select('*')),
      must(sb.from('vocab_items').select('*').eq('lesson_id', id).order('position').order('id')),
      sb.from('questions').select('id', { count: 'exact', head: true }).eq('lesson_id', id),
      must(sb.from('game_sessions').select('*').eq('lesson_id', id).order('played_at', { ascending: false }).limit(5)),
    ]);
    return { missing: false as const, lesson, grade: grade as Grade | null, games: games as Game[], templates: templates as Template[], vocab: vocab as Vocab[], nq: qcount.count || 0, sessions: sessions as Session[] };
  }, [id]);
  const [rules, setRules] = useState<Game | null>(null);
  const [showVocab, setShowVocab] = useState(false);

  if (!configured) return <main className="wrap page"><NotConfigured /></main>;
  if (error) return <main className="wrap page"><Msg text={error} kind="err" /></main>;
  if (!data) return <main className="wrap page"><Loading /></main>;
  if (data.missing) return <main className="wrap page"><p className="empty">Không tìm thấy bài học này. <Link href="/">Về trang chủ</Link></p></main>;
  const { lesson, grade, games, templates, vocab, nq, sessions } = data;
  const tpl = (k: string) => templates.find(t => t.key === k);
  const toggleFav = async (g: Game) => { await sb.from('games').update({ is_favorite: !g.is_favorite }).eq('id', g.id); reload(); };

  return (
    <main className="wrap page" style={{ ['--gc' as string]: grade?.color }}>
      <div className="crumbs"><Link href="/">Trang chủ</Link><span>›</span>{grade && <><Link href={`/k/${grade.id}`}>{grade.name}</Link><span>›</span></>}<span>Unit {lesson.unit}</span></div>
      <div className="row between" style={{ alignItems: 'flex-end', marginBottom: 6 }}>
        <div>
          <span className="chip g">{grade?.name} · Unit {lesson.unit}</span>
          <h1 style={{ marginTop: 8 }}>{lesson.title}</h1>
          <span className="muted">{vocab.length} từ vựng · {nq} câu hỏi{lesson.topic_tags?.length ? ' · chủ đề: ' + lesson.topic_tags.join(', ') : ''}</span>
        </div>
        {session && <Link className="btn ghost" href={`/soan/bai/${lesson.id}`}>Soạn bài này</Link>}
      </div>
      {lesson.summary && <p style={{ maxWidth: 760 }}>{lesson.summary}</p>}

      <h2 style={{ marginTop: 24 }}>Trò chơi</h2>
      {!games.length ? <p className="empty">Bài này chưa có trò chơi.{session && <> <Link href={`/soan/bai/${lesson.id}/tro-choi/moi`}>Tạo trò chơi đầu tiên</Link></>}</p> :
        <div className="grid wide">
          {games.filter(g => g.published || session).map(g => (
            <div key={g.id} className="game-card">
              <div className="row between">
                <span className="chip">{tpl(g.template_key)?.name || g.template_key}</span>
                {session ? <button className="star" onClick={() => toggleFav(g)} aria-pressed={g.is_favorite} aria-label="Đánh dấu yêu thích">{g.is_favorite ? '★' : '☆'}</button>
                  : g.is_favorite && <span className="star">★</span>}
              </div>
              <h3>{g.title}{!g.published && <span className="muted small"> (đang ẩn)</span>}</h3>
              <span className="small muted">{g.players} · {g.duration}</span>
              <div className="row"><Link className="btn" href={`/play/${g.id}`}>Chơi</Link><button className="btn ghost" onClick={() => setRules(g)}>Luật chơi</button></div>
            </div>))}
        </div>}

      {vocab.length > 0 && <section style={{ marginTop: 28 }}>
        <div className="row between"><h2 style={{ margin: 0 }}>Từ vựng</h2><button className="btn ghost small" onClick={() => setShowVocab(v => !v)}>{showVocab ? 'Thu gọn' : `Xem ${vocab.length} từ`}</button></div>
        {showVocab && <div className="scroll" style={{ marginTop: 12 }}><table className="t">
          <thead><tr><th>Từ</th><th>Loại</th><th>Phiên âm</th><th>Nghĩa</th></tr></thead>
          <tbody>{vocab.map(v => <tr key={v.id}><td><b>{v.word}</b></td><td>{v.pos}</td><td>{v.ipa}</td><td>{v.meaning_vi}</td></tr>)}</tbody>
        </table></div>}
      </section>}

      {sessions.length > 0 && <section style={{ marginTop: 28 }}>
        <h2>Trận gần đây</h2>
        <div className="scroll"><table className="t"><thead><tr><th>Thời gian</th><th>Lớp</th><th>Trò chơi</th><th>Tỉ số</th></tr></thead>
          <tbody>{sessions.map(s => <tr key={s.id}><td>{fmtDate(s.played_at)}</td><td>{s.class_name || '—'}</td><td>{games.find(g => g.id === s.game_id)?.title || '—'}</td><td>{s.teams.map(t => `${t.name} ${t.score}`).join(' – ')}</td></tr>)}</tbody>
        </table></div>
      </section>}
      <RulesDialog game={rules} template={rules ? tpl(rules.template_key) : undefined} open={!!rules} onClose={() => setRules(null)} />
    </main>
  );
}
