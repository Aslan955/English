'use client';
import { useEffect, useState } from 'react';
import { shuffle } from '@/lib/util';
import { type BoardProps, type TemplateDef, type VItem } from '../core';

type Card = { id: number; pair: number; text: string; side: 'w' | 'm'; done: number | null };

function Board({ items, api }: BoardProps) {
  const { teams, turn } = api;
  const [cards, setCards] = useState<Card[]>(() => {
    const vs = shuffle(items.filter((x): x is VItem => x.type === 'v' && !!x.meaning)).slice(0, 8);
    return shuffle(vs.flatMap((v, i) => [{ id: i * 2, pair: i, text: v.word, side: 'w' as const, done: null }, { id: i * 2 + 1, pair: i, text: v.meaning, side: 'm' as const, done: null }]));
  });
  const [up, setUp] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [fb, setFb] = useState('');

  const flip = (id: number) => {
    if (busy || up.includes(id) || cards.find(c => c.id === id)?.done != null) return;
    api.sound.open();
    const now = [...up, id]; setUp(now);
    if (now.length < 2) return;
    const [a, b] = now.map(x => cards.find(c => c.id === x)!);
    setBusy(true); api.mark();
    if (a.pair === b.pair && a.side !== b.side) {
      api.award(turn, 100); api.sound.ok(); api.confetti(40); setFb(`Đúng cặp! ${teams[turn].name} +100 và được lật tiếp.`);
      setTimeout(() => {
        setCards(cs => { const next = cs.map(c => (c.pair === a.pair ? { ...c, done: turn } : c)); if (next.every(c => c.done != null)) setTimeout(api.end, 900); return next; });
        setUp([]); setBusy(false);
      }, 700);
    } else {
      api.sound.no(); setFb(`Chưa khớp. Đến lượt ${teams[(turn + 1) % teams.length].name}.`);
      setTimeout(() => { setUp([]); setBusy(false); api.nextTurn(); }, 1400);
    }
  };
  useEffect(() => { if (cards.length === 0) setFb('Bài này chưa có từ vựng kèm nghĩa.'); }, [cards.length]);
  return <>
    <div className="mt-grid">
      {cards.map((c, i) => {
        const shown = up.includes(c.id) || c.done != null;
        return (
          <button key={c.id} className={'mt-card' + (c.done != null ? ' done' : shown ? ' up' : '')} style={c.done != null ? { ['--tc' as string]: `var(--t${c.done})` } : undefined}
            onClick={() => flip(c.id)} aria-label={shown ? c.text : `Ô số ${i + 1}`}>
            {shown ? c.text : <span className="q">{i + 1}</span>}
          </button>);
      })}
    </div>
    <p className="g-left" aria-live="polite">{fb || `${teams[turn]?.name} lật hai ô để tìm cặp từ – nghĩa.`}</p>
  </>;
}

export const matching: TemplateDef = {
  key: 'matching', name: 'Ghép cặp', source: 'vocab', minItems: 6, teamsMin: 2, teamsMax: 4, usesTimer: false, Board,
};
