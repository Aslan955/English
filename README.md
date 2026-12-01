# English Game Hub – kho trò chơi tiếng Anh theo khối lớp

## Cấu trúc repo

| Thư mục | Nội dung |
|---|---|
| `web/` | **App mới (Phase 1)**: Next.js. Khối lớp → Bài học → Trò chơi, khu soạn bài `/soan`, 6 mẫu trò chơi. Deploy bằng một project Vercel riêng (Root Directory = `web`). |
| `supabase/` | `schema.sql` (bảng gốc) và `002_phase1.sql` (khối lớp, từ vựng, mẫu trò chơi, trò chơi, kết quả trận). Chạy trong Supabase → SQL Editor. |
| gốc repo | Trang HTML cũ (`index.html`, `play/`, `admin/`), vẫn chạy ở english-eight-xi.vercel.app cho tới khi app mới thay thế. |

## Biến môi trường cho Vercel (project app mới)

- `NEXT_PUBLIC_SUPABASE_URL` = `https://pfmpbfqowpehbiufaghw.supabase.co`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` = Publishable key (Supabase → Project Settings → API Keys). Không dùng Secret key.

## Thêm mẫu trò chơi mới

1. Viết `web/game/templates/<key>.tsx` (xuất một `TemplateDef` có `Board`).
2. Thêm vào `web/game/registry.ts`.
3. Thêm một dòng vào bảng `game_templates`.
