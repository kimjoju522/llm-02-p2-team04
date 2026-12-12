-- 손 7종목 상세 화면 칸(heritage_items 칸 추가)과 만드는 과정 표(heritage_steps)
-- 원본: data/hand7/schema.sql (Minji, 2026-12-11). 2026-12-12 김승희가 마이그레이션으로 옮김. 값(seed)은 data/hand7/seed.sql 을 SQL Editor 에서 따로 실행한다.

-- 손 7종목 상세 화면 칸 — 마이그레이션 초안 (Minji, 2026-12-11)
-- 종목 md(단청장_공개데이터.md·대고장_공개데이터.md …)의 '저장 위치' 칸을 모은 것. 화면에 나가는 공개용 칸만 넣었고,
-- 조사 메모·출처 비교·확인 상태(check_status)·지정 번호 원문 같은 조사용 칸은 넣지 않는다(research/에 남김).
-- 승희님 kimseunghee 브랜치 supabase/baseline/001_schema.sql 의 heritage_items 에 칸을 더하고,
-- 만드는 과정 테이블 heritage_steps 를 새로 만든다. 아직 supabase/migrations/에 넣지 않은 초안.
-- 이미 있는 칸(그대로 씀): heritage_items.summary · image_path · image_license
-- 이전 초안(조사 자료 전체를 넣던 판): git 418ead5^:data/hand7/schema_draft.sql

-- 1) heritage_items: 상세 화면 칸
alter table public.heritage_items
  -- 첫 화면
  add column if not exists detail_title                 text,   -- md '상세 제목'(필드명 협의 → 이 이름으로 제안)
  add column if not exists description                  text,   -- 상세 소개 2문장
  add column if not exists image_caption                text,   -- md '이미지 캡션'(필드명 협의 → 이 이름으로 제안)
  add column if not exists image_credit                 text,   -- 대표 이미지 출처 이름
  add column if not exists image_source_url             text,
  -- 문양 살펴보기 (문양이 있는 종목만)
  add column if not exists motif_image_path             text,
  add column if not exists motif_image_caption          text,
  add column if not exists motif_image_credit           text,
  add column if not exists motif_image_source_url       text,
  add column if not exists motif_image_license          text,
  -- 더 보기: 장인 (이수자·가족 이름, 얼굴 사진은 동의 전 넣지 않음)
  add column if not exists holder_name                  text,
  add column if not exists holder_story                 text,
  add column if not exists work_example                 text,
  add column if not exists work_example_image_path      text,
  add column if not exists work_example_image_caption   text,
  add column if not exists work_example_image_credit    text,
  add column if not exists work_example_image_source_url text,
  add column if not exists work_example_image_license   text,
  -- 출처(화면 하단): [{"name":"대구역사문화대전 단청장","url":"https://…"}] 순서대로
  add column if not exists source_links                 jsonb not null default '[]',
  -- 영상 버튼
  add column if not exists video_url                    text,
  add column if not exists video_label                  text;

-- 2) 만드는 과정 (md '만드는 과정' 표 한 행 = 한 행)
create table if not exists public.heritage_steps (
  item_id          text not null references public.heritage_items(id),
  step_no          int  not null,
  easy_title       text not null,   -- 쉬운 제목 (예: 밑그림 그리기)
  term             text,            -- 전통 용어 (예: 출초), 없으면 빈칸
  body             text not null,   -- 한 줄 설명
  image_path       text,
  image_alt        text,            -- md 이미지 링크 글자
  image_credit     text,
  image_source_url text,
  image_license    text,
  video_url        text,            -- 단계별 짧은 구간 영상(있을 때만)
  video_label      text,
  primary key (item_id, step_no)
);

-- 3) 읽기 권한 (baseline 002_access.sql과 같은 방식: 누구나 읽기)
alter table public.heritage_steps enable row level security;
grant select on public.heritage_steps to anon, authenticated;
drop policy if exists "만드는 과정은 누구나 본다" on public.heritage_steps;
create policy "만드는 과정은 누구나 본다" on public.heritage_steps
  for select to anon, authenticated using (true);
