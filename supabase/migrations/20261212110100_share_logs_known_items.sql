-- 사용자 웹 MBTI 테스트의 행동 기록 (이름·연락처 없음, 통계용)
-- 전에는 결과 종류(quiz_logs)만 남아서, 매니저 홈의 '결과 공유 비율'이 예시 숫자였고
-- 테스트에서 고른 '들어 본 종목'은 어디에도 남지 않았다.
-- 1) share_logs: 결과 공유, 부적 저장, AI 복 이야기, 찜을 한 번 할 때마다 한 줄
-- 2) quiz_logs.known_items: 테스트 전에 들어 본 종목 (인지도 변화의 근거)
-- 누구나 넣기만 하고, 보는 것은 직원만이다. 여러 번 돌려도 같은 결과가 나오게 썼다.

-- 1) 테스트 행동 기록
create table if not exists public.share_logs (
  id         bigint generated always as identity primary key,
  kind       text not null check (kind in ('share', 'card', 'ai_story', 'like')),
             -- share=결과 공유, card=부적 이미지 저장, ai_story=AI 복 이야기, like=굿즈 찜
  item_id    text references public.heritage_items (id),              -- 결과로 나온 종목 (찜은 그 굿즈의 종목)
  product_id text check (length(product_id) <= 60),                   -- 찜한 굿즈 id (like 일 때만)
  channel    text check (channel in ('native', 'copy')),              -- 공유 방법: 휴대폰 공유 창 / 링크 복사
  created_at timestamptz not null default now(),
  check ((kind = 'like') = (product_id is not null)),
  check (channel is null or kind = 'share')
);

create index if not exists share_logs_created_idx on public.share_logs (created_at);

alter table public.share_logs enable row level security;
revoke all on public.share_logs from anon, authenticated;
grant insert (kind, item_id, product_id, channel) on public.share_logs to anon, authenticated;
grant select on public.share_logs to authenticated;

drop policy if exists share_logs_add on public.share_logs;
create policy share_logs_add on public.share_logs for insert to anon, authenticated with check (true);
drop policy if exists staff_read on public.share_logs;
create policy staff_read on public.share_logs for select to authenticated
  using (public.my_role() is not null);

-- 2) 테스트에서 고른 '들어 본 종목' (7종목 id 만, 없으면 빈 목록)
alter table public.quiz_logs
  add column if not exists known_items text[] not null default '{}';

alter table public.quiz_logs drop constraint if exists quiz_logs_known_items_check;
alter table public.quiz_logs add constraint quiz_logs_known_items_check
  check (known_items <@ array['jogakjang', 'somokjang', 'changhojang', 'dancheongjang',
                              'daegojang', 'mopiljang', 'hahyangju']::text[]);

grant insert (result_type, known_items) on public.quiz_logs to anon, authenticated;
