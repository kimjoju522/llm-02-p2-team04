-- 공명:共鳴 — 누가 무엇을 읽고 쓸 수 있나 (RLS)
-- 모든 표에 RLS를 켠다. 정책이 없는 표(requests, contents, tasks, holder_calls)는
-- 공개 키로는 아무것도 못 하고, 운영매니저 서버(DATABASE_URL)만 쓴다.

alter table public.heritage_items enable row level security;
alter table public.classes        enable row level security;
alter table public.fundings       enable row level security;
alter table public.applications   enable row level security;
alter table public.pledges        enable row level security;
alter table public.profiles       enable row level security;
alter table public.reviews        enable row level security;
alter table public.quiz_logs      enable row level security;
alter table public.game_logs      enable row level security;
alter table public.requests       enable row level security;
alter table public.contents       enable row level security;
alter table public.tasks          enable row level security;
alter table public.holder_calls   enable row level security;

-- 기본 권한을 먼저 거둔 뒤 필요한 것만 준다
revoke all on all tables in schema public from anon, authenticated;

-- ----- 누구나 읽기: 7종목, 게시된 클래스·펀딩 -----
grant select on public.heritage_items, public.classes, public.fundings to anon, authenticated;

create policy "7종목은 누구나 본다" on public.heritage_items
  for select to anon, authenticated using (true);

create policy "게시된 클래스는 누구나 본다" on public.classes
  for select to anon, authenticated using (status in ('published', 'closed'));

create policy "게시된 펀딩은 누구나 본다" on public.fundings
  for select to anon, authenticated using (status in ('published', 'closed'));

-- ----- 클래스 신청 -----
-- 넣기: 누구나(로그인 안 해도). 게시 중인 클래스에만, 상태는 '신청'으로만.
grant insert (class_id, user_id, name, phone, people, message) on public.applications to anon, authenticated;
-- 보기·취소: 로그인한 본인 것만. 바꿀 수 있는 칸은 status 하나, 바꿀 수 있는 값은 '취소'뿐.
grant select on public.applications to authenticated;
grant update (status) on public.applications to authenticated;

create policy "신청은 누구나 넣는다" on public.applications
  for insert to anon, authenticated
  with check (
    (user_id is null or user_id = auth.uid())
    and exists (select 1 from public.classes c where c.id = class_id and c.status = 'published')
  );

create policy "내 신청은 내가 본다" on public.applications
  for select to authenticated using (user_id = auth.uid());

create policy "내 신청은 내가 취소한다" on public.applications
  for update to authenticated
  using (user_id = auth.uid() and status in ('applied', 'contacted', 'confirmed'))
  with check (user_id = auth.uid() and status = 'canceled');

-- ----- 펀딩 참여 -----
grant insert (funding_id, user_id, name, phone, qty, message) on public.pledges to anon, authenticated;
grant select on public.pledges to authenticated;
grant update (status) on public.pledges to authenticated;

create policy "펀딩 참여는 누구나 넣는다" on public.pledges
  for insert to anon, authenticated
  with check (
    (user_id is null or user_id = auth.uid())
    and exists (select 1 from public.fundings f where f.id = funding_id and f.status = 'published')
  );

create policy "내 펀딩 참여는 내가 본다" on public.pledges
  for select to authenticated using (user_id = auth.uid());

create policy "내 펀딩 참여는 내가 취소한다" on public.pledges
  for update to authenticated
  using (user_id = auth.uid() and status in ('pledged', 'contacted', 'confirmed'))
  with check (user_id = auth.uid() and status = 'canceled');

-- ----- 마이페이지: 이름, 후기 -----
grant select, insert on public.profiles to authenticated;
grant update (nickname) on public.profiles to authenticated;

create policy "내 프로필은 내가 본다" on public.profiles
  for select to authenticated using (user_id = auth.uid());
create policy "내 프로필은 내가 만든다" on public.profiles
  for insert to authenticated with check (user_id = auth.uid());
create policy "내 프로필은 내가 고친다" on public.profiles
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

grant select, insert on public.reviews to authenticated;
grant update (body) on public.reviews to authenticated;

create policy "내 후기는 내가 본다" on public.reviews
  for select to authenticated using (user_id = auth.uid());
-- 후기는 다녀온(attended) 내 신청에만
create policy "다녀온 클래스에만 후기를 쓴다" on public.reviews
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.applications a
                where a.id = application_id and a.user_id = auth.uid() and a.status = 'attended')
  );
create policy "내 후기는 내가 고친다" on public.reviews
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ----- 테스트·미니게임 기록: 넣기만 -----
grant insert (result_type) on public.quiz_logs to anon, authenticated;
grant insert (item_id, completed) on public.game_logs to anon, authenticated;
create policy "테스트 결과를 남긴다" on public.quiz_logs for insert to anon, authenticated with check (true);
create policy "미니게임 기록을 남긴다" on public.game_logs for insert to anon, authenticated with check (true);

-- ----- 남은 자리·참여 수: 개인정보 없이 숫자만 공개 -----
-- 신청 표는 공개 키로 못 읽으므로, 게시된 것의 합계만 돌려주는 함수를 둔다.
create or replace function public.public_counts()
returns table (kind text, id text, n int)
language sql stable security definer set search_path = '' as $$
  select 'class', c.id, c.seed_count + coalesce(sum(a.people) filter (where a.status <> 'canceled'), 0)::int
    from public.classes c left join public.applications a on a.class_id = c.id
   where c.status in ('published', 'closed')
   group by c.id
  union all
  select 'funding', f.id, f.seed_count + coalesce(sum(p.qty) filter (where p.status <> 'canceled'), 0)::int
    from public.fundings f left join public.pledges p on p.funding_id = f.id
   where f.status in ('published', 'closed')
   group by f.id;
$$;
revoke all on function public.public_counts() from public;
grant execute on function public.public_counts() to anon, authenticated;

-- ----- 실시간: 운영매니저 웹에서 게시하면 사용자 웹에 바로 뜨게 -----
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.classes, public.fundings;
  end if;
end $$;
