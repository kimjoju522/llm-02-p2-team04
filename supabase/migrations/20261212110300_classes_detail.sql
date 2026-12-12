-- 원데이 클래스 상세 칸: 난이도·대상·최소 인원·진행 순서·도구·준비물
-- 전에는 클래스에 이름·하는 일·가져가는 것만 있어서, 종목마다 수업이 어떻게 흘러가는지
-- (카드뉴스 '진행 순서'·'수업 정보' 장, 사용자 웹 클래스 상세)가 빠져 있었다.
-- 처음 값은 data/classes 의 준비 중 클래스 7개(HYUNHEE 브랜치 클래스 기획 입력 기준)에 있다.
-- 읽기 권한은 classes 표 권한(게시된 클래스는 누구나 본다)을 그대로 쓴다. 여러 번 돌려도 된다.

alter table public.classes
  add column if not exists level      text check (length(level) <= 20),          -- 난이도 (예: 입문)
  add column if not exists target     text check (length(target) <= 40),         -- 대상 (예: 전 연령, 성인(만 19세 이상))
  add column if not exists min_people int  check (min_people > 0),               -- 여는 최소 인원
  add column if not exists steps      jsonb not null default '[]'::jsonb
                                      check (jsonb_typeof(steps) = 'array'),     -- 진행 순서 [{stage, minutes, content}]
  add column if not exists tools      text[] not null default '{}',              -- 쓰는 도구·작업 방식
  add column if not exists materials  text[] not null default '{}';              -- 주최 측이 준비하는 재료
