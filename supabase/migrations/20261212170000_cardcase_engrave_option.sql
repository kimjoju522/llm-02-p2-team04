-- 새김(조각장 명함케이스) 이름 각인 옵션 + 상세페이지 변경 (2026-12-12 새김 변경 목록)
-- 1) 주문에 고른 구성(option_label)·새길 이름(engrave_text)·각인 안내 동의(option_agreed)·추가 금액(option_extra)을 남긴다.
--    추가 금액과 합계는 손님 화면이 아니라 DB가 상품의 options 에서 다시 계산한다 (금액을 바꿔 보내도 소용없게).
-- 2) 새김 값: 가격 22만 원, 재료 백동(양백), 만든 사람 조각장 보유자 조각 [기획 예시], 각인 옵션·선물 대상·환불 안내·니켈 주의.
--    확인 전인 무게는 비우고(스테인리스 기준 60g이라 맞지 않음), 수납 장수·각인 시 제작 기간·몸체 제작처는 확인되면 고친다.
-- 여러 번 돌려도 같은 결과가 나온다.

-- ===== 1) 주문: 고른 구성 =====
alter table public.orders
  add column if not exists option_label  text check (option_label is null or char_length(option_label) <= 40),
  add column if not exists engrave_text  text check (engrave_text is null or char_length(engrave_text) between 1 and 20),
  add column if not exists option_agreed boolean not null default false,
  add column if not exists option_extra  int not null default 0;

create or replace function public.fill_order() returns trigger
language plpgsql security definer set search_path = '' as $$
declare p public.products;
        opt jsonb;
        extra int := 0;
begin
  select * into p from public.products where id = new.product_id for update;
  if p.status is distinct from 'published' or p.price is null or p.is_sample then
    raise exception '지금은 주문할 수 없는 상품이에요';
  end if;
  -- 고를 수 있는 구성이 있는 상품이면 그중 하나를 꼭 고른다. 없으면 구성 칸은 비운다.
  if jsonb_typeof(p.options) = 'array' and jsonb_array_length(p.options) > 0 then
    select o into opt from jsonb_array_elements(p.options) o where o->>'이름' = new.option_label limit 1;
    if opt is null then raise exception '구성을 골라 주세요'; end if;
    extra := coalesce(nullif(opt->>'추가 금액', '')::int, 0);
    if opt ? '입력' then
      new.engrave_text := nullif(btrim(coalesce(new.engrave_text, '')), '');
      if new.engrave_text is null then raise exception '%을 적어 주세요', opt->>'입력'; end if;
      if opt ? '안내' and not new.option_agreed then raise exception '각인 안내에 동의해 주세요'; end if;
    else
      new.engrave_text := null;
      new.option_agreed := false;
    end if;
  else
    new.option_label := null;
    new.engrave_text := null;
    new.option_agreed := false;
  end if;
  if p.stock is not null then
    if p.stock < new.qty then
      raise exception '재고가 부족해요 (남은 수량 %개)', p.stock;
    end if;
    update public.products set stock = stock - new.qty where id = p.id;
  end if;
  new.option_extra := extra;
  new.unit_price := p.price + extra;
  new.amount := (p.price + extra) * new.qty;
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

-- ===== 2) 새김 상품 값 =====
update public.products set
  price = 220000,
  materials = '백동(양백: 구리에 니켈을 섞은 금속) / 겉면: 두드림 결 + 대나무·매화 돋을무늬, 안쪽: 머리카락처럼 가는 결의 무광(헤어라인)',
  maker = '조각: 대구 조각장 김용운 보유자 [기획 예시] · 무늬: 보유자의 대나무·매화 · 기획: 공명',
  subtitle = '대구 조각장 보유자가 대나무·매화를 새긴 백동 명함케이스',
  description = '눈 쌓인 들판 같은 두드림 결 위에 대나무와 매화를 새긴 백동 명함케이스. 조각장 보유자가 한 점씩 손으로 두드려, 같은 결은 하나도 없습니다. 원하면 받는 분의 이름도 새겨 드려요.',
  weight_g = null,
  options = '[{"순서":"1","이름":"각인 없음","추가 금액":0,"설명":"대나무·매화 무늬만 새긴 기본 구성"},{"순서":"2","이름":"이름 각인","추가 금액":10000,"설명":"원하는 이름을 케이스에 새겨 드려요","입력":"새길 이름","안내":"이름을 새긴 상품은 한 사람을 위해 만드는 물건이라, 단순 변심으로는 교환·환불하기 어려워요."}]'::jsonb,
  care = '마른 천으로 닦아 주세요. 세제·연마제·화학약품은 쓰지 마세요. 백동은 손과 공기에 닿으며 빛이 조금씩 깊어질 수 있어요. 떨어뜨리면 찍히거나 휠 수 있어요. 손자국이 남으면 마른 천으로 결을 따라 살살 닦아 주세요',
  faq = '[{"순서":"1","질문":"명함이 몇 장 들어가나요?","답":"일반 명함(90×50mm)이 약 25장 들어가요. 두꺼운 고급지 명함이라면 조금 덜 들어갈 수 있어요"},{"순서":"2","질문":"카드도 넣을 수 있나요?","답":"신용카드·교통카드처럼 85.6×54mm 카드도 들어가요. 다만 금속이 카드 신호를 막아, 케이스에 넣은 채로는 교통카드가 찍히지 않아요. 찍을 때는 꺼내 주세요"},{"순서":"3","질문":"무늬가 닳지는 않나요?","답":"손으로 두드린 쇠는 더 단단해져요. 손이 자주 닿는 곳은 조금씩 윤이 나는데, 오래 쓴 사람만의 결이에요"},{"순서":"4","질문":"녹이 슬지 않나요?","답":"백동은 구리에 니켈을 섞은 금속이라 녹에 강해요. 오래 쓰면 빛이 조금 깊어질 수 있는데, 마른 천으로 닦아 주면 돼요. 물기가 닿으면 바로 닦아 주세요"},{"순서":"5","질문":"이름을 새길 수 있나요?","답":"네. 구성에서 ‘이름 각인’(+10,000원)을 고르고 새길 이름을 적어 주세요. 이름을 새긴 상품은 단순 변심으로 교환·환불하기 어려워요"},{"순서":"6","질문":"금속 알레르기가 있어도 괜찮나요?","답":"백동에는 니켈이 들어 있어요. 니켈·금속 알레르기가 있다면 피부에 오래 닿지 않게 주의해 주세요"}]'::jsonb,
  product_details = '[{"순서":"1","부분":"크기","설명":"약 93×61×9mm. 셔츠 앞주머니나 가방 안주머니에 들어가는 크기예요"},{"순서":"2","부분":"수납","설명":"일반 명함(90×50mm) 약 25장. 신용카드·교통카드(85.6×54mm)도 들어가요"},{"순서":"3","부분":"겉면","설명":"손으로 두드린 결 위에 대나무·매화 무늬를 도드라지게 새겼어요"},{"순서":"4","부분":"안쪽","설명":"머리카락처럼 가는 결의 무광(헤어라인) 마감이라 명함이 덜 미끄러지고 꺼내기 쉬워요"},{"순서":"5","부분":"뚜껑","설명":"경첩으로 열리고 딸깍 닫혀, 가방 속에서 명함이 쏟아지지 않아요"},{"순서":"6","부분":"소재","설명":"백동(양백). 은처럼 하얗게 빛나는, 구리에 니켈을 섞은 금속이에요"},{"순서":"7","부분":"이름 각인","설명":"고르면 원하는 이름을 케이스에 새겨 드려요(+10,000원)"}]'::jsonb,
  specs = '{"각인":"고를 수 있음: 이름 각인(+10,000원)","금속·마감":"백동(양백), 겉면 두드림 결, 안쪽 헤어라인 무광. 도금 없음","수납":"일반 명함(90×50mm) 약 25장, 카드(85.6×54mm) 가능","여닫는 방식":"경첩 뚜껑, 딸깍 닫힘","인증":"해당 없음"}'::jsonb,
  recommend_for = '[{"순서":"1","내용":"첫 출근을 앞둔 동생·친구·자녀에게, 이제부터 채워 갈 하얀 눈밭 하나를"},{"순서":"2","내용":"새 명함을 받은 날, 첫 장을 꽂아 둘 단 하나의 자리를 찾는 분께"},{"순서":"3","내용":"부모님·직장 상사의 승진·퇴직을 축하하며, 그분의 이름을 새겨 드리고 싶은 분께"},{"순서":"4","내용":"매일 손에 닿는 물건 하나쯤은 이야기가 있는 것을 두고 싶은 분께"}]'::jsonb,
  notice = array['*아래는 제작 공정상 생기는 자연스러운 현상으로, 교환·반품 사유가 되지 않습니다.','1) 손으로 두드려 결의 모양과 깊이가 제품마다 조금씩 다른 것','2) 금속 표면의 미세한 결·점','3) 사진과 실제 색감·광택이 조금 다를 수 있는 것','4) 모니터·조명에 따라 색이 다르게 보이는 것','5) 제작 과정에서 생기는 1mm 이내의 크기 차이','6) 사용 중 생긴 찍힘·긁힘·손때','*이름을 새긴 상품은 한 사람을 위해 만드는 물건이라, 단순 변심으로는 교환·환불하기 어려워요.','*백동에는 니켈이 들어 있어요. 니켈·금속 알레르기가 있다면 피부에 오래 닿지 않게 주의해 주세요.','*금속 케이스라 카드를 넣은 채로는 교통카드·출입카드가 인식되지 않아요.','*배송 완료 후 7일 이내 파손·불량은 사진을 첨부해 문의해 주시면 무상 교환합니다.','*모서리가 금속이니 어린이가 갖고 놀지 않게 해 주세요.']::text[],
  warranty = '구매 후 1년 무상 A/S(사용 중 생긴 찍힘·긁힘은 제외), 1년 뒤에는 유상 A/S. 교환·환불은 배송 완료 후 7일 이내 사진을 첨부해 문의. 단순 변심은 왕복 배송비 고객 부담이며, 이름을 새긴 상품은 단순 변심 교환·환불이 어려워요'
where id = 'cardcase';

select id, price, weight_g, jsonb_array_length(options) as options, left(materials, 20) as materials,
  (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'orders' and column_name in ('option_label','engrave_text','option_agreed','option_extra')) as order_cols
from public.products where id = 'cardcase';
