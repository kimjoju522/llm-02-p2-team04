-- 에이전트 참고 자료 표(ref_benchmarks·ref_cases, 직원만 읽기)
-- 원본: data/reference/schema.sql (Minji, 2026-12-11). 2026-12-12 김승희가 마이그레이션으로 옮김. 값(seed)은 data/reference/seed.sql 을 SQL Editor 에서 따로 실행한다.

-- 에이전트 참고 자료 표 초안 (Minji, 2026-12-11). 아직 supabase/migrations에 넣지 않음.
-- 먼저 승희님 baseline + migrations 20261210120000_staff_and_shop.sql(my_role 함수)이 적용돼 있어야 한다.
-- 손님 화면에는 안 나가고, 직원(총괄 관리자·운영 매니저·공명 테스터)과 서버의 에이전트만 읽는다.
begin;

-- 가격·운영 참고값: 클래스·굿즈 가격·시간·정원, 플랫폼 수수료
create table if not exists public.ref_benchmarks (
  id            text primary key,                 -- b-001
  kind          text not null check (kind in ('class', 'goods', 'platform')),
  name          text not null,                    -- 사례·상품·플랫폼 이름
  field         text,                             -- 분야 (전통공예, 전통주, 붓 …)
  region        text,
  price_min     int check (price_min >= 0),       -- 원
  price_max     int check (price_max >= 0),
  duration_min  int check (duration_min > 0),     -- 분
  capacity      int check (capacity > 0),         -- 회당 인원
  fee_rate      numeric(5, 2) check (fee_rate >= 0 and fee_rate <= 100),  -- %
  takeaway      text,                             -- 결과물·구성
  basis         text,                             -- 기준 시점·조건
  source_url    text,
  check_status  text not null default '미검증' check (check_status in ('원문 확인', '미검증')),
  note          text,
  updated_at    timestamptz not null default now(),
  check (price_max is null or price_min is null or price_max >= price_min)
);

-- 참고 사례: 잘된 체험·굿즈·홍보 사례
create table if not exists public.ref_cases (
  id            text primary key,                 -- r-001
  case_code     text,                             -- 조사 문서의 사례 번호 (R1 등)
  name          text not null,
  scope         text not null check (scope in ('국내 오프라인', '국내 온라인', '해외', '소규모·지역')),
  region        text,
  form          text,                             -- 체험·굿즈·공연·숏폼 …
  what          text,                             -- 무엇을 했나
  result        text,                             -- 성과 (문서 숫자 그대로)
  pattern       text,                             -- 조사 문서 5장의 반복 성공 패턴
  year          text,
  source_url    text,
  check_status  text not null default '미검증' check (check_status in ('원문 확인', '미검증')),
  note          text,
  updated_at    timestamptz not null default now()
);

-- 읽기 권한: 직원만 (손님 anon은 못 봄). 고치기는 SQL(seed)로만 한다.
alter table public.ref_benchmarks enable row level security;
alter table public.ref_cases      enable row level security;
grant select on public.ref_benchmarks, public.ref_cases to authenticated;

drop policy if exists staff_read on public.ref_benchmarks;
create policy staff_read on public.ref_benchmarks for select to authenticated using (public.my_role() is not null);
drop policy if exists staff_read on public.ref_cases;
create policy staff_read on public.ref_cases for select to authenticated using (public.my_role() is not null);

commit;
