'use client';
import { useMemo, useState } from 'react';
import type { Question, Vocab } from '@/lib/types';
import { speak } from '@/game/core';
import { Icon } from './Icon';

const LET = 'ABCD';

/** Băng tiêu đề kiểu phiếu: "UNIT 5: …" + "VOCABULARY & PRACTICE" */
export function UnitBanner({ unit, title, sub = 'Vocabulary & Practice' }: { unit: number | string; title: string; sub?: string }) {
  return (
    <div className="ws-banner">
      <span className="ws-badge" aria-hidden="true"><Icon name="book" size={40} /></span>
      <div className="ws-pills">
        <span className="ws-pill top">Unit {unit}: {title}</span>
        <span className="ws-pill bottom">{sub}</span>
      </div>
    </div>
  );
}

/** Nhóm từ theo loại từ để có dòng tiêu đề như phiếu (VERBS…, NOUNS…) */
function family(pos: string | null) {
  const p = (pos || '').toLowerCase().trim();
  if (/^phr\.?\s*v|^v/.test(p)) return 'Verbs & verb phrases';
  if (/^n/.test(p)) return 'Nouns & noun phrases';
  if (/^adj/.test(p)) return 'Adjectives';
  if (/^adv/.test(p)) return 'Adverbs';
  return 'Other words & phrases';
}

export function VocabTable({ vocab }: { vocab: Vocab[] }) {
  const groups = useMemo(() => {
    const m = new Map<string, Vocab[]>();
    for (const v of vocab) { const f = family(v.pos); m.set(f, [...(m.get(f) || []), v]); }
    return [...m.entries()];
  }, [vocab]);
  let n = 0;
  return (
    <div className="scroll">
      <table className="ws-table">
        <colgroup><col style={{ width: 56 }} /><col /><col style={{ width: 90 }} /><col /><col /></colgroup>
        <thead><tr><th>STT</th><th>Words</th><th>POS</th><th>IPA</th><th>Meaning</th></tr></thead>
        <tbody>
          {groups.map(([g, list]) => [
            <tr key={g} className="grp"><td colSpan={5}>{g}</td></tr>,
            ...list.map(v => { n += 1; return (
              <tr key={v.id}>
                <td className="c">{n}</td>
                <td>
                  <span className="ws-word">
                    {v.image_url ? <img src={v.image_url} alt="" /> : null}
                    <b>{v.word}</b>
                    <button className="ws-say" onClick={() => speak(v.word, v.audio_url || undefined)} aria-label={`Nghe ${v.word}`} title="Nghe đọc"><Icon name="audio" size={16} /></button>
                  </span>
                </td>
                <td className="c">{v.pos}</td>
                <td className="ipa">{v.ipa}</td>
                <td>{v.meaning_vi}</td>
              </tr>); }),
          ])}
        </tbody>
      </table>
    </div>
  );
}

type Ex = { key: string; items: Question[] };

const TITLE: Record<string, string> = {
  sent: 'Choose the best answer A, B, C or D to complete each sentence.',
  para: 'Choose the sentence that is closest in meaning to the given sentence.',
  read: 'Read the passage and choose the best answer A, B, C or D for each blank.',
  pron: 'Choose the word that is different from the others. Circle A, B, C or D.',
  vocab: 'Choose the correct word or meaning. Circle A, B, C or D.',
  listen: 'Listen and choose the best answer A, B, C or D.',
};
const keyOf = (q: Question) => q.passage_label ? 'read:' + q.passage_label : ['gram', 'ctx', 'form'].includes(q.category) ? 'sent' : q.category;
const kindOf = (key: string) => key.startsWith('read:') ? 'read' : key;

/** Gom các câu liên tiếp cùng dạng thành một bài tập, giữ thứ tự trên phiếu */
function buildExercises(qs: Question[]): Ex[] {
  const sorted = [...qs].sort((a, b) => (a.worksheet_no ?? 1e9) - (b.worksheet_no ?? 1e9) || a.position - b.position || a.id - b.id);
  const out: Ex[] = []; const loose = new Map<string, Ex>();
  for (const q of sorted) {
    const k = keyOf(q);
    if (q.worksheet_no == null) { // câu không có số trên phiếu: gom theo dạng
      const ex = loose.get(k); if (ex) { ex.items.push(q); continue; }
      const nx = { key: k, items: [q] }; loose.set(k, nx); out.push(nx); continue;
    }
    const last = out.at(-1);
    if (last && last.key === k) last.items.push(q); else out.push({ key: k, items: [q] });
  }
  return out;
}

/** Ghép các câu của đoạn văn, đánh số lại chỗ trống (1), (2)… theo bài tập */
function passageOf(ex: Ex) {
  const map = new Map<number, number>();
  ex.items.forEach((q, i) => { if (q.worksheet_no != null) map.set(q.worksheet_no, i + 1); });
  const seen = new Set<string>(); const parts: string[] = [];
  for (const q of ex.items) { const p = (q.passage || '').trim(); if (p && !seen.has(p)) { seen.add(p); parts.push(p); } }
  const text = parts.join(' ').replace(/\((\d+)\)/g, (m, d) => map.has(+d) ? `(${map.get(+d)})` : m);
  return text.split(/(\(\d+\)\s*_{2,})/).map((s, i) => /^\(\d+\)\s*_{2,}$/.test(s)
    ? <span key={i} className="ws-gap">{s.match(/\(\d+\)/)![0]} ______</span> : <span key={i}>{s}</span>);
}

function blanks(s: string) {
  return s.split(/(\(\d+\)\s*_{2,}|_{3,})/).map((p, i) => /^(\(\d+\)\s*)?_{2,}$/.test(p) ? <span key={i} className="ws-blank">______</span> : <span key={i}>{p}</span>);
}

function cols(opts: string[]) {
  const m = Math.max(...opts.map(o => o.length));
  return m <= 16 ? 'c4' : m <= 34 ? 'c2' : 'c1';
}

export function Practice({ qs }: { qs: Question[] }) {
  const [show, setShow] = useState(false);
  const exercises = useMemo(() => buildExercises(qs.filter(q => q.kind === 'mcq' && q.options?.length === 4)), [qs]);
  if (!exercises.length) return <p className="empty">Bài này chưa có câu hỏi trắc nghiệm.</p>;
  return (
    <div className="ws-practice">
      <div className="ws-practice-head">
        <h2>Practice exercise</h2>
        <button className={'btn small ' + (show ? 'good' : 'ghost')} onClick={() => setShow(v => !v)} aria-pressed={show}>
          <Icon name={show ? 'check' : 'eye'} size={16} />{show ? 'Đang hiện đáp án' : 'Hiện đáp án'}
        </button>
      </div>
      {exercises.map((ex, ei) => {
        const kind = kindOf(ex.key);
        return (
          <section key={ex.key + ei} className="ws-ex">
            <h3><span>Exercise {ei + 1}.</span> {TITLE[kind] || 'Choose the best answer A, B, C or D.'}</h3>
            {kind === 'read' && <p className="ws-passage">{passageOf(ex)}</p>}
            <ol className="ws-qs">
              {ex.items.map((q, i) => (
                <li key={q.id}>
                  <p className="ws-q"><b>Question {i + 1}.</b> {q.prompt ? blanks(q.prompt) : null}</p>
                  <div className={'ws-opts ' + cols(q.options!)}>
                    {q.options!.map((o, k) => (
                      <span key={k} className={show && k === q.answer ? 'ok' : ''}>
                        <b>{LET[k]}.</b> {o}{show && k === q.answer && <Icon name="check" size={16} />}
                      </span>
                    ))}
                  </div>
                  {show && q.explanation && <p className="ws-exp">{q.explanation}</p>}
                </li>
              ))}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
