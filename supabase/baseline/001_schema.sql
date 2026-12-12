-- 공명:共鳴 — 사용자 웹(Vercel)과 운영매니저 웹(localhost)이 같이 쓰는 표
--
-- 누가 무엇을 하나
--   사용자 웹: 공개용 키(anon)로 브라우저에서 바로 붙는다. 게시된 클래스·펀딩만 읽고,
--             신청·펀딩 참여는 넣기만 한다. 로그인한 사람은 자기 기록만 본다.
--   운영매니저 웹: 운영관리자 컴퓨터의 서버가 DATABASE_URL(비밀번호 포함)로 붙는다.
--             이 연결은 RLS를 거치지 않으므로 모든 표를 읽고 쓴다. 비밀값은 서버 .env에만 둔다.
--
-- 단계(status)
--   classes·fundings: draft(초안) → manager_check(운영관리자 확인) → holder_check(보유자 확인)
--                     → published(게시, 사용자 웹에 보임) → closed(마감, 계속 보임)


-- ===== 7종목 =====
create table public.heritage_items (
  id            text primary key,                 -- 예: changhojang
  name          text not null unique,             -- 창호장
  level         text not null check (level in ('national', 'daegu')),
  daegu_no      int,                              -- 대구광역시 무형유산 제n호
  national_no   int,                              -- 국가무형유산 종목 번호(포털 주소용)
  designated_year int,
  district      text,
  summary       text not null,
  image_path    text,                             -- 사용자 웹 images/ 안의 파일
  image_license text,                             -- 공공누리 유형
  sort_order    int not null default 0
);

-- ===== 원데이 클래스 =====
create table public.classes (
  id          text primary key default ('c-' || substr(gen_random_uuid()::text, 1, 8)),
  item_id     text not null references public.heritage_items(id),
  title       text not null,
  activity    text not null,                      -- 하는 일
  takeaway    text,                               -- 들고 가는 것
  starts_at   timestamptz,                        -- 회차 (없으면 '회차 준비 중')
  duration_min int,
  place       text,
  price       int check (price >= 0),
  capacity    int check (capacity > 0),
  seed_count  int not null default 0,             -- 시연용 기본 신청 인원
  note        text,
  status      text not null default 'draft'
              check (status in ('draft', 'manager_check', 'holder_check', 'published', 'closed')),
  published_at timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ===== 굿즈 펀딩 =====
create table public.fundings (
  id          text primary key default ('g-' || substr(gen_random_uuid()::text, 1, 8)),
  item_id     text not null references public.heritage_items(id),
  title       text not null,
  description text not null,
  price       int not null check (price >= 0),
  goal        int not null check (goal > 0),      -- 목표 인원(개수)
  ends_at     date not null,                      -- 펀딩 마감
  seed_count  int not null default 0,             -- 시연용 기본 참여 수
  note        text,
  status      text not null default 'draft'
              check (status in ('draft', 'manager_check', 'holder_check', 'published', 'closed')),
  published_at timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ===== 클래스 신청 =====
create table public.applications (
  id          uuid primary key default gen_random_uuid(),
  class_id    text not null references public.classes(id),
  user_id     uuid references auth.users(id) on delete set null,  -- 로그인한 사람만
  name        text not null check (char_length(name) between 1 and 40),
  phone       text not null check (char_length(phone) between 9 and 20),
  people      int not null default 1 check (people between 1 and 10),
  message     text check (char_length(message) <= 500),
  status      text not null default 'applied'
              check (status in ('applied', 'contacted', 'confirmed', 'attended', 'canceled')),
  is_demo     boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ===== 펀딩 참여 =====
create table public.pledges (
  id          uuid primary key default gen_random_uuid(),
  funding_id  text not null references public.fundings(id),
  user_id     uuid references auth.users(id) on delete set null,
  name        text not null check (char_length(name) between 1 and 40),
  phone       text not null check (char_length(phone) between 9 and 20),
  qty         int not null default 1 check (qty between 1 and 20),
  message     text check (char_length(message) <= 500),
  status      text not null default 'pledged'
              check (status in ('pledged', 'contacted', 'confirmed', 'canceled')),
  is_demo     boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ===== 마이페이지 =====
create table public.profiles (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  nickname    text not null default '공명 회원' check (char_length(nickname) between 1 and 20),
  created_at  timestamptz not null default now()
);

create table public.reviews (
  id             uuid primary key default gen_random_uuid(),
  application_id uuid not null unique references public.applications(id) on delete cascade,
  user_id        uuid not null references auth.users(id) on delete cascade,
  body           text not null check (char_length(body) between 1 and 300),
  created_at     timestamptz not null default now()
);

-- ===== 테스트·미니게임 기록 (통계용, 개인정보 없음) =====
create table public.quiz_logs (
  id          bigint generated always as identity primary key,
  result_type text not null check (result_type in ('grain', 'pattern')),  -- 결을 읽는 사람 / 무늬 새기는 사람
  created_at  timestamptz not null default now()
);

create table public.game_logs (
  id          bigint generated always as identity primary key,
  item_id     text not null references public.heritage_items(id),
  completed   boolean not null default false,
  created_at  timestamptz not null default now()
);

-- ===== 운영매니저 웹 전용 (공개 키로는 못 봄) =====
-- 보유자 요청: "하루 수업을 열고 싶다" / "우리 걸로 굿즈를 만들고 싶다"
create table public.requests (
  id          uuid primary key default gen_random_uuid(),
  item_id     text not null references public.heritage_items(id),
  kind        text not null check (kind in ('class', 'funding')),
  said        text,                               -- 보유자가 한 말
  answers     jsonb not null default '{}',        -- 문답 답
  class_id    text references public.classes(id),
  funding_id  text references public.fundings(id),
  created_at  timestamptz not null default now()
);

-- AI가 만든 결과물: 개설·펀딩 기획안, 인스타그램 캐러셀, 포스트
create table public.contents (
  id          uuid primary key default gen_random_uuid(),
  request_id  uuid references public.requests(id) on delete cascade,
  kind        text not null check (kind in ('class_plan', 'funding_plan', 'carousel', 'post')),
  body        jsonb not null default '{}',
  checks      jsonb not null default '[]',        -- 사실 확인 표시
  status      text not null default 'draft'
              check (status in ('draft', 'manager_check', 'holder_check', 'published')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- 일정·할 일
create table public.tasks (
  id          uuid primary key default gen_random_uuid(),
  due_on      date not null,
  item_id     text not null references public.heritage_items(id),
  kind        text not null check (kind in ('class', 'funding')),
  title       text not null,
  step        text not null default '직접 추가',   -- 문답 / 운영관리자 확인 / 보유자 확인 / 게시 / 신청자 연락 / 진행 / 마무리
  note        text,
  done        boolean not null default false,
  created_at  timestamptz not null default now()
);

-- 보유자 통화 기록
create table public.holder_calls (
  id          uuid primary key default gen_random_uuid(),
  item_id     text not null references public.heritage_items(id),
  called_on   date not null,
  memo        text,
  created_at  timestamptz not null default now()
);

create index on public.classes (status);
create index on public.fundings (status);
create index on public.applications (class_id);
create index on public.applications (user_id);
create index on public.pledges (funding_id);
create index on public.pledges (user_id);
create index on public.tasks (due_on);

-- updated_at 자동 갱신
create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;

create trigger classes_touch      before update on public.classes      for each row execute function public.touch_updated_at();
create trigger fundings_touch     before update on public.fundings     for each row execute function public.touch_updated_at();
create trigger applications_touch before update on public.applications for each row execute function public.touch_updated_at();
create trigger pledges_touch      before update on public.pledges      for each row execute function public.touch_updated_at();
create trigger contents_touch     before update on public.contents     for each row execute function public.touch_updated_at();

-- 게시할 때 published_at 채움
create or replace function public.stamp_published() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status = 'published' and (old.status is distinct from 'published') then new.published_at := now(); end if;
  return new;
end $$;
create trigger classes_published  before update on public.classes  for each row execute function public.stamp_published();
create trigger fundings_published before update on public.fundings for each row execute function public.stamp_published();
