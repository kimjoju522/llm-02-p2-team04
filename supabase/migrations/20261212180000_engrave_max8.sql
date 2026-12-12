-- 새김 이름 각인: 새길 이름은 최대 8자 (2026-12-12 결정). 화면(maxlength=8)과 DB 둘 다 막는다.
-- 여러 번 돌려도 같은 결과가 나온다.
alter table public.orders drop constraint if exists orders_engrave_text_check;
alter table public.orders add constraint orders_engrave_text_check
  check (engrave_text is null or char_length(engrave_text) between 1 and 8);

-- 상품 안내에도 8자를 적는다
update public.products set
  options = jsonb_set(options, '{1,설명}', '"원하는 이름을 8자까지 케이스에 새겨 드려요"'),
  faq = (select jsonb_agg(case when f->>'질문' = '이름을 새길 수 있나요?'
           then jsonb_set(f, '{답}', '"네. 구성에서 ‘이름 각인’(+10,000원)을 고르고 새길 이름을 8자까지 적어 주세요. 이름을 새긴 상품은 단순 변심으로 교환·환불하기 어려워요"')
           else f end order by (f->>'순서')::int) from jsonb_array_elements(faq) f),
  product_details = (select jsonb_agg(case when d->>'부분' = '이름 각인'
           then jsonb_set(d, '{설명}', '"고르면 원하는 이름을 8자까지 케이스에 새겨 드려요(+10,000원)"')
           else d end order by (d->>'순서')::int) from jsonb_array_elements(product_details) d),
  specs = jsonb_set(specs, '{각인}', '"고를 수 있음: 이름 각인(+10,000원, 8자까지)"')
where id = 'cardcase' and options->1->>'이름' = '이름 각인';

select options->1->>'설명' as opt, (select f->>'답' from jsonb_array_elements(faq) f where f->>'질문' = '이름을 새길 수 있나요?') as faq,
  specs->>'각인' as spec,
  (select pg_get_constraintdef(c.oid) from pg_constraint c where c.conname = 'orders_engrave_text_check') as rule
from public.products where id = 'cardcase';
