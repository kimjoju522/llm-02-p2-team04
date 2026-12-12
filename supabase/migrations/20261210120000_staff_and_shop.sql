-- 공명: 직원 권한, 굿즈샵(상품·주문·문의), 홍보 게시물 공개, 이미지 저장소
-- 기존 테이블의 구조와 데이터는 바꾸지 않는다. 여러 번 실행해도 되게 썼다.
begin;

-- 1) 직원. admin=공명 관리자, member=공명 팀원(보기만), manager=운영 매니저
create table if not exists public.staff (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  name       text not null check (length(name) between 1 and 40),
  role       text not null check (role in ('admin', 'member', 'manager')),
  created_at timestamptz not null default now()
);

create or replace function public.my_role() returns text
language sql stable security definer set search_path = '' as $$
  select role from public.staff where user_id = auth.uid()
$$;

create or replace function public.is_editor() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.my_role() in ('admin', 'manager'), false)
$$;

create or replace function public.keep_one_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.role = 'admin' and (tg_op = 'DELETE' or new.role <> 'admin')
     and not exists (select 1 from public.staff where role = 'admin' and user_id <> old.user_id) then
    raise exception '마지막 공명 관리자는 지울 수 없어요';
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;

create or replace trigger keep_one_admin before update or delete on public.staff
  for each row execute function public.keep_one_admin();

alter table public.staff enable row level security;
revoke all on public.staff from anon, authenticated;
grant select, insert, update, delete on public.staff to authenticated;

drop policy if exists staff_read on public.staff;
create policy staff_read on public.staff for select to authenticated
  using (user_id = auth.uid() or public.my_role() = 'admin');
drop policy if exists staff_manage on public.staff;
create policy staff_manage on public.staff for all to authenticated
  using (public.my_role() = 'admin') with check (public.my_role() = 'admin');

-- 2) 굿즈 상품
create table if not exists public.products (
  id           text primary key default gen_random_uuid()::text,
  item_id      text not null references public.heritage_items (id),
  title        text not null check (length(title) between 1 and 60),
  description  text not null default '' check (length(description) <= 2000),
  price        int check (price > 0),              -- 비우면 가격 미정(주문 불가)
  images       text[] not null default '{}',
  is_sample    boolean not null default true,      -- 시안(주문 불가)
  status       text not null default 'draft'
               check (status in ('draft', 'manager_check', 'holder_check', 'published', 'closed')),
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint no_liquor_sale check (item_id <> 'hahyangju' or price is null)
);

-- 3) 굿즈 주문. 결제 대행사를 붙이기 전에는 'ordered'(주문 접수)까지만 간다
create table if not exists public.orders (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users (id) on delete set null,
  product_id  text not null references public.products (id),
  qty         int not null check (qty between 1 and 10),
  unit_price  int not null,
  amount      int not null,
  receiver    text not null check (length(receiver) between 1 and 40),
  phone       text not null check (length(phone) between 9 and 20),
  zipcode     text not null check (length(zipcode) between 5 and 6),
  address     text not null check (length(address) between 5 and 200),
  memo        text check (length(memo) <= 200),
  status      text not null default 'ordered'
              check (status in ('ordered', 'paid', 'preparing', 'shipped', 'delivered', 'canceled', 'refunded')),
  payment_ref text,
  paid_at     timestamptz,
  courier     text,
  tracking_no text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- 4) 문의 (배송·환불 등)
create table if not exists public.inquiries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid default auth.uid() references auth.users (id) on delete set null,
  order_id    uuid references public.orders (id) on delete set null,
  category    text not null check (category in ('product', 'shipping', 'refund', 'class', 'etc')),
  body        text not null check (length(body) between 1 and 1000),
  answer      text check (length(answer) <= 2000),
  answered_at timestamptz,
  created_at  timestamptz not null default now()
);

-- 주문 금액·상태는 브라우저가 보낸 값을 믿지 않고 서버가 채운다
create or replace function public.fill_order() returns trigger
language plpgsql security definer set search_path = '' as $$
declare p public.products;
begin
  select * into p from public.products where id = new.product_id;
  if p.status is distinct from 'published' or p.price is null or p.is_sample then
    raise exception '지금은 주문할 수 없는 상품이에요';
  end if;
  new.unit_price := p.price;
  new.amount := p.price * new.qty;
  new.status := 'ordered';
  new.payment_ref := null;
  new.paid_at := null;
  new.courier := null;
  new.tracking_no := null;
  new.created_at := now();
  new.updated_at := now();
  return new;
end $$;

create or replace trigger orders_fill before insert on public.orders
  for each row execute function public.fill_order();
create or replace trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();
create or replace trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();
create or replace trigger products_published before update on public.products
  for each row execute function public.stamp_published();

-- 사용자는 결제 전 주문만 취소한다
create or replace function public.cancel_order(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.orders set status = 'canceled'
   where id = p_id and user_id = auth.uid() and status = 'ordered';
  if not found then raise exception '취소할 수 없는 주문이에요. 문의를 남겨 주세요'; end if;
end $$;

alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.inquiries enable row level security;
revoke all on public.products, public.orders, public.inquiries from anon, authenticated;
grant select on public.products to anon;
grant select, insert, update, delete on public.products to authenticated;
grant select, insert, update on public.orders, public.inquiries to authenticated;

drop policy if exists products_public_read on public.products;
create policy products_public_read on public.products for select to anon, authenticated
  using (status in ('published', 'closed'));

drop policy if exists orders_own_read on public.orders;
create policy orders_own_read on public.orders for select to authenticated
  using (user_id = auth.uid());
drop policy if exists orders_own_add on public.orders;
create policy orders_own_add on public.orders for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists inquiries_own_read on public.inquiries;
create policy inquiries_own_read on public.inquiries for select to authenticated
  using (user_id = auth.uid());
drop policy if exists inquiries_own_add on public.inquiries;
create policy inquiries_own_add on public.inquiries for insert to authenticated
  with check (user_id = auth.uid() and answer is null and answered_at is null
    and (order_id is null or exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())));

-- 5) 직원 권한. 보기: 직원 모두 / 고치기: 공명 관리자·운영 매니저
--    신청자·주문자 정보는 공명 팀원에게 보이지 않는다
do $$
declare t text;
begin
  foreach t in array array['classes', 'fundings', 'contents', 'requests', 'tasks', 'holder_calls', 'products'] loop
    execute format('drop policy if exists staff_read on public.%I', t);
    execute format('create policy staff_read on public.%I for select to authenticated using (public.my_role() is not null)', t);
    execute format('drop policy if exists editor_write on public.%I', t);
    execute format('create policy editor_write on public.%I for all to authenticated using (public.is_editor()) with check (public.is_editor())', t);
  end loop;
  foreach t in array array['applications', 'pledges', 'orders', 'inquiries'] loop
    execute format('drop policy if exists editor_read on public.%I', t);
    execute format('create policy editor_read on public.%I for select to authenticated using (public.is_editor())', t);
    execute format('drop policy if exists editor_update on public.%I', t);
    execute format('create policy editor_update on public.%I for update to authenticated using (public.is_editor()) with check (public.is_editor())', t);
  end loop;
  foreach t in array array['reviews', 'quiz_logs', 'game_logs'] loop
    execute format('drop policy if exists staff_read on public.%I', t);
    execute format('create policy staff_read on public.%I for select to authenticated using (public.my_role() is not null)', t);
  end loop;
end $$;

-- 6) 게시한 홍보물만 누구나 본다 (확인 표시 같은 내부 값은 빼고)
create or replace function public.published_posts()
returns table (id uuid, kind text, body jsonb, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select c.id, c.kind, c.body, c.created_at from public.contents c
  where c.status = 'published' and c.kind in ('carousel', 'post')
  order by c.created_at desc limit 30
$$;

revoke all on function public.my_role(), public.is_editor(), public.keep_one_admin(), public.fill_order(),
  public.cancel_order(uuid), public.published_posts() from public, anon, authenticated;
grant execute on function public.my_role(), public.is_editor(), public.cancel_order(uuid) to authenticated;
grant execute on function public.published_posts() to anon, authenticated;

-- 7) 굿즈 사진·카드뉴스 이미지 저장소 (누구나 보기, 올리기는 공명 관리자·운영 매니저)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists media_editor_all on storage.objects;
create policy media_editor_all on storage.objects for all to authenticated
  using (bucket_id = 'media' and public.is_editor())
  with check (bucket_id = 'media' and public.is_editor());

-- 8) 기존 테이블은 로그인 계정의 쓰기 권한이 없어서 연다. 실제로 누가 되는지는 위의 규칙(RLS)이 정한다
grant select, insert, update, delete on public.classes, public.fundings, public.contents,
  public.requests, public.tasks, public.holder_calls to authenticated;
grant select on public.quiz_logs, public.game_logs to authenticated;

commit;

-- 첫 공명 관리자: Authentication > Users 에서 계정을 만든 뒤, 이메일을 바꿔 한 번만 실행
-- insert into public.staff (user_id, name, role)
--   select id, '이름', 'admin' from auth.users where email = '내이메일';
