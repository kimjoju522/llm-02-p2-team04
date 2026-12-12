-- 운영 매니저 웹 도움 봇 '울림이' 대화 기록
-- 전에는 대화가 화면 메모리에만 있어서 새로고침하면 사라지고, 무엇을 자주 묻는지 알 수 없었다.
-- 한 줄 = 대화 한 마디(매니저 질문 또는 울림이 답). 답에는 도움이 됐는지(👍👎)를 남길 수 있다.
-- 직원은 자기 대화만 읽고 쓰고 지운다. 총괄 관리자는 전체를 읽는다. 손님(anon)은 볼 수 없다.
-- 개인정보가 섞일 수 있어서 90일 지난 대화는 새 대화가 들어올 때 지운다.
-- 여러 번 돌려도 같은 결과가 나오게 if not exists 로 쓴다.

create table if not exists public.ulimi_messages (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  thread_id  uuid not null,                                            -- 대화 묶음 ('대화 지우기' 뒤 새로 시작)
  role       text not null check (role in ('me', 'bot')),              -- me=매니저, bot=울림이
  text       text not null check (length(text) between 1 and 2000),
  screen     text check (length(screen) <= 40),                        -- 물어볼 때 보던 화면 (예: review)
  go         text check (length(go) <= 40),                            -- 울림이가 안내한 화면
  via        text check (length(via) <= 80),                           -- 답한 방법 (AI 이름·걸린 시간 / 기본 안내)
  helpful    boolean,                                                  -- 👍 true / 👎 false / 안 누름 null
  feedback   text check (length(feedback) <= 300),                     -- 👎 일 때 한 줄 메모
  created_at timestamptz not null default now()
);

create index if not exists ulimi_messages_user_idx on public.ulimi_messages (user_id, created_at desc);
create index if not exists ulimi_messages_created_idx on public.ulimi_messages (created_at);

alter table public.ulimi_messages enable row level security;
revoke all on public.ulimi_messages from anon, authenticated;
grant select, delete on public.ulimi_messages to authenticated;
grant insert (thread_id, role, text, screen, go, via) on public.ulimi_messages to authenticated;
grant update (helpful, feedback) on public.ulimi_messages to authenticated;

drop policy if exists ulimi_read on public.ulimi_messages;
create policy ulimi_read on public.ulimi_messages for select to authenticated
  using ((user_id = auth.uid() and public.my_role() is not null) or public.my_role() = 'admin');

drop policy if exists ulimi_add on public.ulimi_messages;
create policy ulimi_add on public.ulimi_messages for insert to authenticated
  with check (user_id = auth.uid() and public.my_role() is not null);

-- 👍👎 는 자기 대화의 울림이 답에만 남긴다
drop policy if exists ulimi_rate on public.ulimi_messages;
create policy ulimi_rate on public.ulimi_messages for update to authenticated
  using (user_id = auth.uid() and role = 'bot' and public.my_role() is not null)
  with check (user_id = auth.uid() and role = 'bot');

drop policy if exists ulimi_clear on public.ulimi_messages;
create policy ulimi_clear on public.ulimi_messages for delete to authenticated
  using (user_id = auth.uid());

-- 90일 지난 대화 지우기. 대화가 새로 들어올 때 한 번씩 돈다 (pg_cron 없이)
create or replace function public.ulimi_purge() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.ulimi_messages where created_at < now() - interval '90 days';
  return null;
end $$;
revoke all on function public.ulimi_purge() from public, anon, authenticated;

drop trigger if exists ulimi_messages_purge on public.ulimi_messages;
create trigger ulimi_messages_purge after insert on public.ulimi_messages
  for each statement execute function public.ulimi_purge();
