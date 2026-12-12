-- 운영 매니저 웹: 인스타 게시 연결 정보 (대사투 웹의 sns_accounts 를 공명용 한 줄 표로 줄임)
-- 총괄 관리자가 Vercel 사이트에서 '계정 연결'을 하면 서버가 여기에 계정 ID·이름과 암호화한 토큰을 적는다.
-- 정책(policy)을 만들지 않는다: 브라우저(anon·로그인 사용자)는 읽을 수 없고, 서버의 service_role 키만 읽고 쓴다.
-- 이미지는 Storage 의 비공개 버킷 sns-temp 에 잠깐 두는데, 버킷은 서버가 처음 올릴 때 만든다.
create table if not exists public.sns_account (
  id int primary key default 1 check (id = 1),
  mode text not null check (mode in ('instagram', 'unified')),
  account_id text not null,
  username text not null default '',
  token text not null,
  expires_at bigint not null,
  refreshed_at bigint not null,
  needs_reconnect boolean not null default false,
  connected_by text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.sns_account enable row level security;
revoke all on public.sns_account from anon, authenticated;
