'use client';
import { useEffect, useState } from 'react';
import { shuffle } from '@/lib/util';
import { speak, type BoardProps, type TemplateDef, type VItem } from '../core';

function Board({ items, api }: BoardProps) {
  const [cards, setCards] = useState(() => items.filter((x): x is VItem => x.type === 'v'));
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [seen, setSeen] = useState(() => new Set([0]));
  const c = cards[i];
  const go = (d: number) => {
    const n = (i + d + cards.length) % cards.length; setI(n); setFlip(false);
    if (!seen.has(n)) { setSeen(s => new Set(s).add(n)); api.mark(); }
  };
  useEffect(() => { api.mark(); /* thẻ đầu tiên */ // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setFlip(f => !f); }
      else if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key.toLowerCase() === 's' && c) speak(c.word);
    };
    addEventListener('keydown', h); return () => removeEventListener('keydown', h);
  });
  if (!c) return <p className="g-left">Bài này chưa có từ vựng.</p>;
  return (
    <div className="fc-wrap">
      <button className={'fc' + (flip ? ' flip' : '')} onClick={() => setFlip(f => !f)} aria-label={flip ? 'Lật về mặt từ' : 'Lật xem nghĩa'}>
        <div className="fc-in">
          <div className="fc-face">
            {c.image && <img className="fc-img" src={c.image} alt="" />}
            <div className="fc-word">{c.word}</div>
            {(c.ipa || c.pos) && <div className="fc-ipa">{c.pos && <i>{c.pos} </i>}{c.ipa}</div>}
          </div>
          <div className="fc-face back">
            <div className="fc-mean">{c.meaning || '—'}</div>
            {c.example && <div className="fc-ex">{c.example}</div>}
          </div>
        </div>
      </button>
      <div className="row" style={{ justifyContent: 'center' }}>
        <button className="g-tb" onClick={() => go(-1)}>← Thẻ trước</button>
        <button className="btn g-big" onClick={() => setFlip(f => !f)}>{flip ? 'Xem từ' : 'Lật thẻ'}</button>
        <button className="g-tb" onClick={() => go(1)}>Thẻ sau →</button>
        <button className="g-tb" onClick={() => speak(c.word)}>Nghe phát âm</button>
        <button className="g-tb" onClick={() => { setCards(x => shuffle(x)); setI(0); setFlip(false); }}>Xáo thẻ</button>
      </div>
      <p className="g-left">Thẻ {i + 1} / {cards.length} · Phím cách để lật, mũi tên để chuyển, S để nghe</p>
    </div>
  );
}

export const flashcard: TemplateDef = {
  key: 'flashcard', name: 'Flashcard', source: 'vocab', minItems: 5, teamsMin: 0, teamsMax: 0, usesTimer: false, Board,
};
