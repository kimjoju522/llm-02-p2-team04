-- 굿즈 재고: 매니저 웹 화면이 쓰는 '재고(stock)' 칸을 DB 상품 표에도 두고, 주문하면 줄고 취소하면 돌아오게 한다.
-- 전에는 매니저 웹이 stock 을 찾는데 DB 에는 stock_limit(한정 수량, 처음 만든 개수)만 있어서 홈의 '재고'가 0으로 보였다.
-- stock 이 비어 있으면(null) 재고를 세지 않는 상품이다 (주문 제작 등). 0이면 품절이라 주문을 받지 않는다.
-- 여러 번 돌려도 같은 결과가 나오게 썼다.

-- 1) 지금 남은 개수
alter table public.products add column if not exists stock int;
alter table public.products drop constraint if exists products_stock_check;
alter table public.products add constraint products_stock_check check (stock is null or stock >= 0);

-- 2) 주문을 넣을 때: 금액·상태는 지금처럼 DB가 채우고, 재고가 있으면 그만큼 뺀다
--    (같은 상품을 동시에 주문해도 재고가 음수가 되지 않게 상품 줄을 잠근다)
create or replace function public.fill_order() returns trigger
language plpgsql security definer set search_path = '' as $$
declare p public.products;
begin
  select * into p from public.products where id = new.product_id for update;
  if p.status is distinct from 'published' or p.price is null or p.is_sample then
    raise exception '지금은 주문할 수 없는 상품이에요';
  end if;
  if p.stock is not null then
    if p.stock < new.qty then
      raise exception '재고가 부족해요 (남은 수량 %개)', p.stock;
    end if;
    update public.products set stock = stock - new.qty where id = p.id;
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
revoke all on function public.fill_order() from public, anon, authenticated;

-- 3) 주문이 취소·환불되면 재고를 돌려놓고, 매니저가 취소를 되돌리면 다시 뺀다
create or replace function public.order_stock() returns trigger
language plpgsql security definer set search_path = '' as $$
declare was_out boolean := old.status in ('canceled', 'refunded');
        now_out boolean := new.status in ('canceled', 'refunded');
        left_n int;
begin
  if was_out = now_out then return new; end if;
  if now_out then
    update public.products set stock = stock + old.qty where id = old.product_id and stock is not null;
  else
    select stock into left_n from public.products where id = new.product_id for update;
    if left_n is not null then
      if left_n < new.qty then raise exception '재고가 부족해서 취소를 되돌릴 수 없어요 (남은 수량 %개)', left_n; end if;
      update public.products set stock = stock - new.qty where id = new.product_id;
    end if;
  end if;
  return new;
end $$;
revoke all on function public.order_stock() from public, anon, authenticated;

drop trigger if exists orders_stock on public.orders;
create trigger orders_stock after update of status on public.orders
  for each row execute function public.order_stock();

-- 4) 활동 기록: 재고 숫자만 바뀐 것(손님 주문·취소로 줄고 늘어난 것)은 '상품 고침'으로 남기지 않는다
--    20261210150000_activity_log.sql 의 함수에서 비교할 때 stock 만 더 뺐다
create or replace function public.log_shop_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_ref text; v_text text; v_name text;
begin
  if public.my_role() is null then return new; end if;
  if tg_op = 'UPDATE' then
    if (to_jsonb(new) - 'updated_at' - 'published_at' - 'stock') = (to_jsonb(old) - 'updated_at' - 'published_at' - 'stock') then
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
