-- 사용자 웹 성인 인증: 술(하향주)은 휴대폰 본인인증으로 19세 이상임을 확인한 회원만 산다.
-- 인증 결과는 서버(app/user/api/adult.js)가 PortOne 에서 직접 확인한 뒤 비밀 키로만 적는다. 브라우저는 읽기만 한다.
-- 생년월일·이름·전화번호는 저장하지 않는다. 누가 언제 인증했는지와 PortOne 인증 번호(같은 인증을 다른 계정이 다시 못 쓰게)만 둔다.
-- 여러 번 돌려도 같은 결과가 나오게 if not exists 로 쓴다.
create table if not exists public.adult_verifications (
  user_id         uuid primary key references auth.users (id) on delete cascade,
  verification_id text not null unique check (verification_id ~ '^iv-[0-9a-f-]{36}$'),
  verified_at     timestamptz not null default now()
);

alter table public.adult_verifications enable row level security;

-- 본인 것만 읽는다. 쓰기 정책은 두지 않는다(비밀 키만 쓸 수 있다).
drop policy if exists adult_own_read on public.adult_verifications;
create policy adult_own_read on public.adult_verifications for select to authenticated
  using (user_id = auth.uid());

revoke insert, update, delete on public.adult_verifications from anon, authenticated;
grant select on public.adult_verifications to authenticated;

-- 지금 로그인한 사람이 1년 안에 성인 인증을 마쳤는지. 나중에 술 주문 정책에서 쓴다(남의 것은 물을 수 없다).
create or replace function public.is_adult()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.adult_verifications a
                 where a.user_id = auth.uid() and a.verified_at > now() - interval '365 days');
$$;
revoke all on function public.is_adult() from public;
grant execute on function public.is_adult() to authenticated;
