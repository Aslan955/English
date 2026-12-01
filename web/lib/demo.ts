import type { Question, Vocab } from './types';
/* Dữ liệu mẫu để chơi thử ở trang Mẫu trò chơi (trích Unit 5 lớp 8) */
const V: [string, string, string, string, string][] = [
  ['ancestral altar', 'n. phr.', '/ænˈses.trəl ˈɔːl.tər/', 'bàn thờ tổ tiên', 'Nam put the offerings on the ancestral altar.'],
  ['light incense', 'v. phr.', '/ˌlaɪt ˈɪnsens/', 'thắp hương', 'We light incense on the first day of Tet.'],
  ['longevity', 'n.', '/lɑːnˈdʒevəti/', 'sự trường thọ', 'We wish our grandparents longevity.'],
  ['offerings', 'n. pl.', '/ˈɔːfərɪŋz/', 'lễ vật, đồ cúng', 'They prepared fruit as offerings.'],
  ['commemorate', 'v.', '/kəˈmeməˌreɪt/', 'tưởng nhớ', 'The festival commemorates the village founders.'],
  ['table manners', 'n. phr.', '/ˈteɪbəl ˌmænərz/', 'phép lịch sự trên bàn ăn', 'Children should learn good table manners.'],
  ['good fortune', 'n. phr.', '/ˌɡʊd ˈfɔːrtʃən/', 'vận may', 'Peach blossoms symbolise good fortune.'],
  ['companion', 'n.', '/kəmˈpænjən/', 'bạn đồng hành', 'My grandfather is a wonderful companion.'],
];
export const DEMO_VOCAB: Vocab[] = V.map(([word, pos, ipa, meaning_vi, example], i) => ({ id: -1 - i, lesson_id: 'demo', position: i, word, pos, ipa, meaning_vi, example, image_url: '', audio_url: '' }));

type Q = Partial<Question> & Pick<Question, 'kind' | 'prompt' | 'points'>;
const Qs: Q[] = [
  { kind: 'mcq', category: 'gram', points: 100, prompt: 'During Tet, families pray ______ good health and happiness.', options: ['to', 'for', 'with', 'about'], answer: 1, explanation: 'pray for sth: cầu mong điều gì.' },
  { kind: 'mcq', category: 'ctx', points: 100, prompt: 'The family prepared fruit and flowers as ______ for their ancestors.', options: ['ornaments', 'companions', 'impressions', 'offerings'], answer: 3, explanation: 'offerings = lễ vật.' },
  { kind: 'mcq', category: 'form', points: 200, prompt: 'The opening ceremony left a lasting ______ on everyone.', options: ['impressively', 'impression', 'impressive', 'impress'], answer: 1, explanation: 'Sau tính từ “lasting” cần danh từ.' },
  { kind: 'tf', category: 'vocab', points: 100, prompt: '“Light incense” means “thắp hương”.', options: ['True', 'False'], answer: 0, explanation: 'Đúng: light incense = thắp hương.' },
  { kind: 'fill', category: 'vocab', points: 200, prompt: 'Many people believe decorations can help chase ______ bad luck.', answer_text: 'away', explanation: 'chase away bad luck: xua đuổi vận rủi.' },
  { kind: 'mcq', category: 'gram', points: 200, prompt: 'The children stopped ______ when their grandmother began speaking.', options: ['talk', 'to talking', 'talked', 'talking'], answer: 3, explanation: 'stop + V-ing.' },
  { kind: 'mcq', category: 'gram', points: 300, prompt: 'During Tet, children are taught ______ respect for older people.', options: ['showing', 'showed', 'to show', 'show'], answer: 2, explanation: 'be taught + to V.' },
  { kind: 'tf', category: 'vocab', points: 100, prompt: '“Longevity” means “sự giàu có”.', options: ['True', 'False'], answer: 1, explanation: 'Sai: longevity = sự trường thọ.' },
  { kind: 'mcq', category: 'form', points: 200, prompt: 'The decorations made the festival more attractive and ______.', options: ['impression', 'impress', 'impressive', 'impressively'], answer: 2, explanation: '“and” nối hai tính từ.' },
  { kind: 'fill', category: 'gram', points: 300, prompt: 'The music made a deep impression ______ the tourists.', answer_text: 'on', explanation: 'make an impression on sb.' },
  { kind: 'mcq', category: 'ctx', points: 100, prompt: 'Lighting incense is an important ______ during the ceremony.', options: ['ornament', 'ritual', 'companion', 'impression'], answer: 1, explanation: 'ritual = nghi thức.' },
  { kind: 'mcq', category: 'form', points: 300, prompt: 'Spending time with family gives elderly people comfort and ______.', options: ['companion', 'accompany', 'accompanying', 'companionship'], answer: 3, explanation: 'Cần danh từ trừu tượng: companionship.' },
  { kind: 'speak', category: 'speak', points: 200, prompt: 'Đọc đúng trọng âm: “commemorate” và “longevity”.', explanation: '/kəˈmeməˌreɪt/ · /lɑːnˈdʒevəti/' },
  { kind: 'speak', category: 'speak', points: 300, prompt: 'Nói 3 câu tiếng Anh về cách gia đình em đón Tết.', explanation: 'Ví dụ: We admire the blooming flowers…' },
];
export const DEMO_QUESTIONS: Question[] = Qs.map((q, i) => ({
  id: -1 - i, lesson_id: 'demo', position: i, category: q.category || 'vocab', options: q.options || null, answer: q.answer ?? null,
  answer_text: q.answer_text || null, explanation: q.explanation || '', worksheet_no: null, passage_label: null, passage: null, ...q,
} as Question));
