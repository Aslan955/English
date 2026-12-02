export type Grade = { id: string; name: string; short: string; curriculum: string; color: string; sort_order: number };
export type Lesson = {
  id: string; grade_id: string | null; unit: number; title: string; summary: string | null;
  topic_tags: string[] | null; published: boolean; updated_at?: string;
};
export type Vocab = {
  id: number; lesson_id: string; position: number; word: string; pos: string | null; ipa: string | null;
  meaning_vi: string | null; example: string | null; image_url: string | null; audio_url: string | null;
};
export type QKind = 'mcq' | 'tf' | 'fill' | 'speak';
export type Question = {
  id: number; lesson_id: string; position: number; kind: QKind; category: string; points: number; prompt: string;
  options: string[] | null; answer: number | null; answer_text: string | null; explanation: string | null;
  worksheet_no: number | null; passage_label: string | null; passage: string | null;
};
export type Template = {
  key: string; name: string; description: string; default_rules: string[]; content_source: 'questions' | 'vocab';
  content_kinds: string[]; min_items: number; teams_min: number; teams_max: number; sort_order: number;
};
export type GameSettings = { time?: number; mode?: 'q' | 'm' | 'f'; teams?: number; count?: number };
export type ItemFilter = { kinds?: string[] };
export type Game = {
  id: string; lesson_id: string; template_key: string; title: string; rules: string[]; settings: GameSettings;
  item_filter: ItemFilter; players: string; duration: string; is_favorite: boolean; published: boolean;
};
export type TeamScore = { name: string; score: number };
export type Session = {
  id: number; game_id: string | null; lesson_id: string | null; class_name: string | null;
  teams: TeamScore[]; tiles_played: number | null; played_at: string;
};
export const CAT: Record<string, string> = {
  vocab: 'Từ vựng', ctx: 'Từ vựng trong câu', form: 'Từ loại', gram: 'Ngữ pháp', para: 'Câu đồng nghĩa',
  read: 'Đọc hiểu', speak: 'Thử thách nói', listen: 'Nghe', pron: 'Phát âm',
};
export const KIND_LABEL: Record<QKind, string> = { mcq: 'Trắc nghiệm', tf: 'Đúng / Sai', fill: 'Điền từ', speak: 'Thử thách nói' };
