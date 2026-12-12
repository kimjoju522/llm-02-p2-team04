-- 클래스 처음 값용 칸 추가 초안 (Minji, 2026-12-11). 아직 supabase/migrations에 넣지 않음.
-- 먼저 승희님 baseline(classes 테이블)이 적용돼 있어야 한다. 읽기 권한은 baseline 002_access의
-- "게시된 클래스는 누구나 본다"(status published·closed)를 그대로 쓰므로 새로 만들지 않는다.
begin;

-- 지난 체험 회차의 근거 주소(안내 게시글·기사). 손님 화면에 '원문 보기'로 걸 수 있다.
alter table public.classes add column if not exists source_url text;

commit;

-- 상세 칸 (2026-12-12): 난이도·대상·최소 인원·진행 순서·도구·준비하는 재료.
-- supabase/migrations/20261212110300_classes_detail.sql 과 같은 내용이다. 둘 중 하나만 돌려도 된다.
alter table public.classes
  add column if not exists level      text check (length(level) <= 20),
  add column if not exists target     text check (length(target) <= 40),
  add column if not exists min_people int  check (min_people > 0),
  add column if not exists steps      jsonb not null default '[]'::jsonb check (jsonb_typeof(steps) = 'array'),
  add column if not exists tools      text[] not null default '{}',
  add column if not exists materials  text[] not null default '{}';
