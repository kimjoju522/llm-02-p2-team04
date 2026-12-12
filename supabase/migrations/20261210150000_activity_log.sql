-- 공명: 직원 활동 기록 (모니터링). 공명 관리자만 보고, 아무도 고치거나 지우지 못한다.
-- 기존 테이블의 구조와 데이터는 바꾸지 않는다. 여러 번 실행해도 되게 썼다.
begin;

create table if not exists public.activity_log (
  id         bigint generated always as identity primary key,
  user_id    uuid references auth.users (id) on delete set null,
  name       text not null default '',
  role       text not null default '',
  kind       text not null check (kind in ('login', 'logout', 'change', 'conflict', 'error')),
  ref        text check (length(ref) <= 80),
  summary    text not null check (length(summary) between 1 and 200),
  cid        text check (length(cid) <= 40),
  created_at timestamptz not null default now()
);
create index if not exists activity_log_time on public.activity_log (created_at desc);

-- 누가·언제는 브라우저가 보낸 값을 믿지 않고 서버가 채운다
create or replace function public.fill_activity() returns trigger
language plpgsql security definer set search_path = '' as $$
declare s public.staff;
begin
  select * into s from public.staff where user_id = auth.uid();
  if s.user_id is null then raise exception '직원만 기록할 수 있어요'; end if;
  new.user_id := s.user_id;
  new.name := s.name;
  new.role := s.role;
  new.created_at := now();
  return new;
end $$;

create or replace trigger activity_fill before insert on public.activity_log
  for each row execute function public.fill_activity();

alter table public.activity_log enable row level security;
revoke all on public.activity_log from anon, authenticated;
grant select, insert on public.activity_log to authenticated;

drop policy if exists activity_admin_read on public.activity_log;
create policy activity_admin_read on public.activity_log for select to authenticated
  using (public.my_role() = 'admin');
drop policy if exists activity_staff_add on public.activity_log;
create policy activity_staff_add on public.activity_log for insert to authenticated
  with check (public.my_role() is not null);

-- 여럿이 같이 쓰는 자료(주문·상품·문의)는 어느 화면에서 고쳐도 여기서 남긴다. 손님이 한 일은 남기지 않는다
create or replace function public.log_shop_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_ref text; v_text text; v_name text;
begin
  if public.my_role() is null then return new; end if;
  if tg_op = 'UPDATE' then
    if (to_jsonb(new) - 'updated_at' - 'published_at') = (to_jsonb(old) - 'updated_at' - 'published_at') then
      return new;
    end if;
  end if;
  if tg_table_name = 'orders' then
    select title into v_name from public.products where id = new.product_id;
    v_ref := 'order:' || new.id;
    if tg_op = 'INSERT' then v_text := '주문 넣음';
    elsif new.status is distinct from old.status then
      v_text := '주문 상태를 ' || case new.status
        when 'ordered' then '새 주문' when 'paid' then '결제 확인' when 'preparing' then '배송 준비'
        when 'shipped' then '발송' when 'delivered' then '배송 완료' when 'canceled' then '취소'
        else '환불' end || '(으)로 바꿈';
    else v_text := '주문 배송 정보 고침';
    end if;
  elsif tg_table_name = 'products' then
    v_name := new.title;
    v_ref := 'product:' || new.id;
    if tg_op = 'INSERT' then v_text := '온라인 상품 올림';
    elsif new.status = 'closed' and old.status <> 'closed' then v_text := '온라인 상품 내림';
    else v_text := '온라인 상품 고침';
    end if;
  else
    if tg_op = 'INSERT' then return new; end if;
    v_name := new.category;
    v_ref := 'inquiry:' || new.id;
    v_text := case when new.answer is distinct from old.answer then '문의에 답함' else '문의 고침' end;
  end if;
  insert into public.activity_log (kind, ref, summary)
  values ('change', v_ref, left(v_text || coalesce(' · ' || v_name, ''), 200));
  return new;
end $$;

create or replace trigger orders_activity after insert or update on public.orders
  for each row execute function public.log_shop_change();
create or replace trigger products_activity after insert or update on public.products
  for each row execute function public.log_shop_change();
create or replace trigger inquiries_activity after insert or update on public.inquiries
  for each row execute function public.log_shop_change();

revoke all on function public.fill_activity(), public.log_shop_change() from public, anon, authenticated;

commit;
