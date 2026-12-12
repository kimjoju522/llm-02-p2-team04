-- 사용자 웹 '가입 마무리' · '내 정보': 닉네임 말고도 연락처·주소를 적어 둘 수 있게 한다 (모두 고르기)
-- 적어 두면 굿즈 주문서와 클래스 신청서에 미리 채워진다. 동의한 때(agreed_at)를 같이 남긴다.
-- 여러 번 돌려도 같은 결과가 나오게 if not exists 로 쓴다 (대시보드에서 먼저 적용했어도 main 머지 때 문제없게).
alter table public.profiles
  add column if not exists phone          text check (phone is null or phone ~ '^[0-9-]{9,20}$'),
  add column if not exists zipcode        text check (zipcode is null or zipcode ~ '^[0-9]{5}$'),
  add column if not exists address        text check (address is null or char_length(address) between 5 and 200),
  add column if not exists address_detail text check (address_detail is null or char_length(address_detail) <= 100),
  add column if not exists agreed_at      timestamptz,
  add column if not exists updated_at     timestamptz not null default now();

grant update (nickname, phone, zipcode, address, address_detail, agreed_at, updated_at) on public.profiles to authenticated;
