'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { sb, must, configured } from '@/lib/supabase';
import { useLoad } from '@/lib/useLoad';
import { itemsFor } from '@/lib/data';
import { DEMO_QUESTIONS, DEMO_VOCAB } from '@/lib/demo';
import type { Game, Grade, Lesson, Question, Template, Vocab } from '@/lib/types';
import { GameShell, type Item } from '@/game/core';
import { TEMPLATES } from '@/game/registry';

type Loaded = { error?: string; title: string; subtitle: string; rules: string[]; items: Item[]; key: string; settings: Game['settings']; back: string; game?: Game };

const fallbackTpl = (key: string): Template => {
  const d = TEMPLATES[key];
  return { key, name: d?.name || key, description: d?.description || '', default_rules: d?.rules || [], content_source: d?.source || 'questions', content_kinds: d?.kinds || [], min_items: d?.minItems || 1, teams_min: d?.teamsMin || 0, teams_max: d?.teamsMax || 0, sort_order: 0 };
};

export default function PlayPage() {
  const { id } = useParams<{ id: string }>();
  const { data, error } = useLoad<Loaded>(async () => {
    if (id.startsWith('demo-')) {
      const key = id.slice(5);
      const tpl = configured ? (await must(sb.from('game_templates').select('*').eq('key', key).maybeSingle()) as Template | null) || fallbackTpl(key) : fallbackTpl(key);
      return { title: tpl.name, subtitle: 'Chơi thử với dữ liệu mẫu (Lớp 8 · Unit 5)', rules: tpl.default_rules, items: itemsFor(tpl, null, DEMO_QUESTIONS, DEMO_VOCAB), key, settings: {}, back: '/mau' };
    }
    if (!configured) throw new Error('Chưa kết nối Supabase.');
    const game = await must(sb.from('games').select('*').eq('id', id).maybeSingle()) as Game | null;
    if (!game) return { error: 'Không tìm thấy trò chơi này.', title: '', subtitle: '', rules: [], items: [], key: '', settings: {}, back: '/' };
    const [tpl, lesson, qs, vs] = await Promise.all([
      must(sb.from('game_templates').select('*').eq('key', game.template_key).maybeSingle()),
      must(sb.from('lessons').select('*').eq('id', game.lesson_id).maybeSingle()),
      must(sb.from('questions').select('*').eq('lesson_id', game.lesson_id).order('position').order('id')),
      must(sb.from('vocab_items').select('*').eq('lesson_id', game.lesson_id).order('position').order('id')),
    ]);
    const l = lesson as Lesson | null;
    const grade = l?.grade_id ? await must(sb.from('grades').select('*').eq('id', l.grade_id).maybeSingle()) as Grade | null : null;
    const t = (tpl as Template | null) || fallbackTpl(game.template_key);
    return {
      title: game.title, subtitle: l ? `${grade?.name || ''} · Unit ${l.unit}: ${l.title}` : '', rules: game.rules?.length ? game.rules : t.default_rules,
      items: itemsFor(t, game, qs as Question[], vs as Vocab[]), key: game.template_key, settings: game.settings || {}, back: `/b/${game.lesson_id}`, game,
    };
  }, [id]);

  if (error || data?.error) return <main className="wrap page"><p className="empty">{error || data?.error} <Link href="/">Về trang chủ</Link></p></main>;
  if (!data) return <main className="wrap page"><p className="muted">Đang tải trò chơi…</p></main>;
  const def = TEMPLATES[data.key];
  if (!def) return <main className="wrap page"><p className="empty">Template “{data.key}” chưa được cài trong app.</p></main>;
  const game = data.game;
  return (
    <GameShell def={def} title={data.title} subtitle={data.subtitle} rules={data.rules} items={data.items} initial={data.settings} backHref={data.back}
      onSave={game ? async (teams, cls, tiles) => {
        const { error: e } = await sb.from('game_sessions').insert({ game_id: game.id, lesson_id: game.lesson_id, class_name: cls || null, teams, tiles_played: tiles });
        return !e;
      } : undefined} />
  );
}
