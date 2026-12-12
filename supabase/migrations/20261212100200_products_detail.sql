-- 굿즈샵 상세페이지 칸(products 칸 추가)
-- 원본: data/goods/schema.sql (Minji, 2026-12-11). 2026-12-12 김승희가 마이그레이션으로 옮김. 값(seed)은 data/goods/seed.sql 을 SQL Editor 에서 따로 실행한다.

-- 굿즈샵 상세페이지 칸 — 마이그레이션 초안 (Minji, 2026-12-11)
-- 승희님 kimseunghee 브랜치 supabase/migrations/20261210120000_staff_and_shop.sql 의 public.products 에
-- 상세페이지 칸만 더한다. 이미 있는 칸(title·description·price·images·is_sample·status)은 그대로 쓴다.
-- 아직 supabase/migrations/에 넣지 않은 초안. 칸 목록은 README.md 7-2, 값은 상품별 md(살빛_무드등.md 등).
-- 읽기 권한: products는 이미 anon·authenticated select 정책(products_public_read)이 있어 새 칸도 같이 읽힌다.
-- 목록 칸(jsonb)은 [{"순서":1,"제목":"…","설명":"…"}]처럼 md 표의 한 행 = 배열 한 항목.

alter table public.products
  -- 1. 기본 정보
  add column if not exists subtitle        text,
  add column if not exists hook            text,
  add column if not exists product_type    text check (product_type in ('전자', '조명', '금속', '술')),
  add column if not exists list_price      int  check (list_price > 0),          -- 정가, 할인할 때만
  add column if not exists options         jsonb not null default '[]',          -- 이름/구성/가격/한정 수량
  add column if not exists stock_limit     int  check (stock_limit > 0),
  add column if not exists ship_fee        int  check (ship_fee >= 0),
  add column if not exists ship_type       text check (ship_type in ('재고', '주문 제작')),
  add column if not exists lead_days       int  check (lead_days >= 0),
  add column if not exists size_image      text,                                 -- 치수 도면 경로

  -- 2. 상세페이지 본문 (글)
  add column if not exists intro_scene     text,
  add column if not exists story_tradition text,
  add column if not exists story_maker     text,
  -- 2. 상세페이지 본문 (목록)
  add column if not exists motifs          jsonb not null default '[]',          -- 순서/문양/뜻/바람
  add column if not exists selling_points  jsonb not null default '[]',          -- 순서/제목/설명
  add column if not exists process_steps   jsonb not null default '[]',          -- 순서/단계/설명
  add column if not exists use_scenes      jsonb not null default '[]',          -- 순서/장면
  add column if not exists recommend_for   jsonb not null default '[]',          -- 순서/내용
  add column if not exists faq             jsonb not null default '[]',          -- 순서/질문/답
  add column if not exists product_details jsonb not null default '[]',          -- 순서/부분/설명

  -- 3. 제품 정보
  add column if not exists size            text,
  add column if not exists weight_g        int  check (weight_g > 0),
  add column if not exists materials       text,
  add column if not exists package_items   text[] not null default '{}',
  add column if not exists install_steps   jsonb not null default '[]',          -- 순서/방법
  add column if not exists care            text,
  add column if not exists maker           text,
  add column if not exists origin_country  text,
  add column if not exists warranty        text,
  add column if not exists shipping_info   text,
  add column if not exists notice          text[] not null default '{}',         -- 안내문구 한 줄씩

  -- 4. 종류별 추가 항목 (조명: 전원·광원·밝기·KC / 금속: 금속·마감·수납·각인 …)
  add column if not exists specs           jsonb not null default '{}';          -- {"항목":"값"}
