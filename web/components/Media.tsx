'use client';
import { useState } from 'react';
import { sb } from '@/lib/supabase';
import { Icon } from './Icon';

const MAX_AUDIO = 2 * 1024 * 1024;

/** Thu nhỏ ảnh còn cạnh dài tối đa `max` px, xuất WebP (nhẹ hơn nhiều so với ảnh chụp gốc) */
async function shrink(file: File, max = 640): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = url; });
    const k = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise<Blob>((ok, bad) => c.toBlob(b => (b ? ok(b) : bad(new Error('Không đọc được ảnh'))), 'image/webp', 0.85));
  } finally { URL.revokeObjectURL(url); }
}

/** Ô chọn ảnh hoặc ghi âm cho một từ vựng: tải lên kho `media` của Supabase, trả về link công khai */
export function MediaField({ kind, value, onChange, folder }: { kind: 'image' | 'audio'; value: string; onChange: (url: string) => void; folder: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const pick = async (file?: File) => {
    if (!file) return; setErr(''); setBusy(true);
    try {
      let body: Blob = file, type = file.type, ext = (file.name.split('.').pop() || 'bin').toLowerCase();
      if (kind === 'image') { body = await shrink(file); type = 'image/webp'; ext = 'webp'; }
      else if (file.size > MAX_AUDIO) throw new Error('File âm thanh tối đa 2 MB.');
      const path = `${folder}/${kind}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
      const { error } = await sb.storage.from('media').upload(path, body, { contentType: type, upsert: false });
      if (error) throw new Error(error.message);
      onChange(sb.storage.from('media').getPublicUrl(path).data.publicUrl);
    } catch (e) { setErr('Không tải lên được: ' + String((e as Error).message || e)); }
    setBusy(false);
  };
  return (
    <div className="stack" style={{ gap: 6 }}>
      <span style={{ fontWeight: 600, fontSize: 14 }}>{kind === 'image' ? 'Hình ảnh' : 'File ghi âm (không bắt buộc)'}</span>
      <div className="media-row">
        {kind === 'image'
          ? (value ? <img className="media-prev" src={value} alt="" /> : <span className="media-prev"><Icon name="image" size={28} /></span>)
          : (value ? <audio src={value} controls style={{ height: 40, maxWidth: 220 }} /> : <span className="media-prev" style={{ width: 84, height: 44 }}><Icon name="audio" size={22} /></span>)}
        <span className="btn ghost small file-btn">{busy ? 'Đang tải…' : value ? 'Đổi file' : kind === 'image' ? 'Chọn ảnh' : 'Chọn file'}
          <input type="file" accept={kind === 'image' ? 'image/*' : 'audio/*'} disabled={busy} onChange={e => { pick(e.target.files?.[0]); e.target.value = ''; }} aria-label={kind === 'image' ? 'Chọn ảnh' : 'Chọn file ghi âm'} /></span>
        {value && <button type="button" className="btn danger small" onClick={() => onChange('')}>Bỏ</button>}
      </div>
      {kind === 'image' && <input className="in" value={value} onChange={e => onChange(e.target.value)} placeholder="…hoặc dán link ảnh https://" aria-label="Link hình ảnh" />}
      {err && <span className="msg err">{err}</span>}
    </div>
  );
}
