-- 운영 매니저 웹: 팀이 함께 보는 할 일·홍보 초안·기획안
-- 전에는 각자 브라우저(localStorage)에만 있어서 다른 컴퓨터에서는 보이지 않았다.
-- 한 줄 = 매니저 웹의 항목 하나. body 에 화면이 쓰는 모양 그대로 담는다.
--   task    = 할 일 (S.tasks)
--   content = 홍보물·기획안 초안 (S.contents. 기획안은 클래스 초안 안에 들어 있다)
--   class   = 클래스 정보 (S.classes. 클래스 홍보물이 가리킨다)
--   product = 굿즈 상품 정보 (S.products. 굿즈 홍보물이 가리킨다)
-- 지울 때는 줄을 없애지 않고 deleted=true 로 남긴다. 그래야 다른 컴퓨터에서도 지워진다.
-- 직원(총괄 관리자·운영 매니저·공명 테스터)만 읽고 쓴다. 손님(anon)은 볼 수 없다.
begin;

create table if not exists public.manager_items (
  kind        text not null check (kind in ('task', 'content', 'class', 'product')),
  id          text not null check (length(id) between 1 and 80),
  body        jsonb not null default '{}',
  deleted     boolean not null default false,
  updated_at  timestamptz not null default now(),
  updated_by  uuid default auth.uid(),
  primary key (kind, id)
);
create index if not exists manager_items_updated_at on public.manager_items (updated_at);

-- 바꾼 시각과 사람은 서버가 적는다 (브라우저 시계가 달라도 순서가 맞게)
create or replace function public.manager_items_stamp() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := clock_timestamp();
  new.updated_by := auth.uid();
  return new;
end $$;
drop trigger if exists manager_items_stamp on public.manager_items;
create trigger manager_items_stamp before insert or update on public.manager_items
  for each row execute function public.manager_items_stamp();

alter table public.manager_items enable row level security;
revoke all on public.manager_items from anon, authenticated;
grant select, insert, update on public.manager_items to authenticated;

drop policy if exists manager_items_read on public.manager_items;
create policy manager_items_read on public.manager_items
  for select to authenticated using (public.is_editor());
drop policy if exists manager_items_add on public.manager_items;
create policy manager_items_add on public.manager_items
  for insert to authenticated with check (public.is_editor());
drop policy if exists manager_items_edit on public.manager_items;
create policy manager_items_edit on public.manager_items
  for update to authenticated using (public.is_editor()) with check (public.is_editor());

commit;
