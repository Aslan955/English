'use client';
import { useEffect, useState } from 'react';
import { shuffle } from '@/lib/util';
import { type BoardProps, type TemplateDef, type VItem } from '../core';

const LIVES = 6;
const KEYS = 'abcdefghijklmnopqrstuvwxyz'.split('');

function Board({ items, api }: BoardProps) {
  const { teams, turn } = api;
  const [words] = useState(() => shuffle(items.filter((x): x is VItem => x.type === 'v' && /[a-z]/i.test(x.word))));
  const [wi, setWi] = useState(0);
  const [got, setGot] = useState<string[]>([]);
  const [lives, setLives] = useState(LIVES);
  const [state, setState] = useState<'play' | 'won' | 'lost'>('play');
  const [fb, setFb] = useState('');
  const w = words[wi];
  const letters = w ? [...new Set(w.word.toLowerCase().replace(/[^a-z]/g, ''))] : [];

  const guess = (L: string) => {
    if (!w || state !== 'play' || got.includes(L)) return;
    const n = [...w.word.toLowerCase()].filter(c => c === L).length;
    const now = [...got, L]; setGot(now);
    if (n) {
      api.award(turn, 10 * n); api.sound.ok();
      if (letters.every(c => now.includes(c))) { api.award(turn, 100); api.confetti(80); api.mark(); setState('won'); setFb(`${teams[turn].name} đoán đúng cả từ! +100 điểm`); }
      else setFb(`Có ${n} chữ “${L.toUpperCase()}”. ${teams[turn].name} +${10 * n} và đoán tiếp.`);
    } else {
      api.sound.no(); const l = lives - 1; setLives(l);
      if (l <= 0) { api.mark(); setState('lost'); setFb('Hết lượt sai! Cùng xem đáp án.'); api.nextTurn(); }
      else { setFb(`Không có chữ “${L.toUpperCase()}”. Đến lượt ${teams[(turn + 1) % teams.length].name}.`); api.nextTurn(); }
    }
  };
  const next = () => {
    if (wi + 1 >= words.length) { api.end(); return; }
    setWi(i => i + 1); setGot([]); setLives(LIVES); setState('play'); setFb('');
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && state !== 'play') { e.preventDefault(); next(); return; }
      if (/^[a-z]$/i.test(e.key) && !e.ctrlKey && !e.metaKey) guess(e.key.toLowerCase());
    };
    addEventListener('keydown', h); return () => removeEventListener('keydown', h);
  });
  if (!w) return <p className="g-left">Bài này chưa có từ vựng.</p>;
  return (
    <div className="hm g-card">
      <div className="g-mh" style={{ justifyContent: 'center' }}>
        <span className="g-chip dim">Từ {wi + 1} / {words.length}</span>
        <span className="hm-lives" aria-label={`Còn ${lives} lượt sai`}>{Array.from({ length: LIVES }, (_, i) => <i key={i} className={i < lives ? '' : 'lost'} />)}</span>
      </div>
      <div className="hm-hint">Gợi ý: {w.meaning || '—'}{w.pos && <span className="muted"> ({w.pos})</span>}</div>
      <div className="hm-word" aria-label="Từ cần đoán">
        {[...w.word].map((c, i) => /[a-z]/i.test(c)
          ? <span key={i}>{got.includes(c.toLowerCase()) || state !== 'play' ? c : ''}</span>
          : <span key={i} className={c === ' ' ? 'sp' : ''} style={c === ' ' ? undefined : { border: 0 }}>{c === ' ' ? '' : c}</span>)}
      </div>
      {state === 'play'
        ? <div className="hm-keys">{KEYS.map(k => <button key={k} className={got.includes(k) ? (w.word.toLowerCase().includes(k) ? 'hit' : 'miss') : ''} disabled={got.includes(k)} onClick={() => guess(k)}>{k}</button>)}</div>
        : <div className="stack" style={{ justifyItems: 'center' }}>{w.ipa && <div className="fc-ipa">{w.ipa}</div>}<button className="btn g-big" autoFocus onClick={next}>{wi + 1 >= words.length ? 'Xem kết quả' : 'Từ tiếp theo'}</button></div>}
      <p className={'g-fb ' + (state === 'won' ? 'good' : state === 'lost' ? 'bad' : '')} aria-live="polite">{fb || `${teams[turn]?.name} chọn một chữ cái.`}</p>
    </div>
  );
}

export const hangman: TemplateDef = {
  key: 'hangman', name: 'Đoán từ', source: 'vocab', minItems: 5, teamsMin: 2, teamsMax: 4, usesTimer: false, Board,
};
