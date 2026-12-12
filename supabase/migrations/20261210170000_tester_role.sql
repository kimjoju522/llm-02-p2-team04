-- 공명: 역할 명칭 정리. admin=총괄 관리자, member=공명 테스터, manager=운영 매니저
-- 공명 테스터(member)는 보기 전용에서 업무 기능을 쓰는 역할로 바뀐다. 활동 모니터링과 직원 관리는 admin 만(기존 정책 그대로).
begin;

create or replace function public.is_editor() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.my_role() in ('admin', 'manager', 'member'), false)
$$;

create or replace function public.keep_one_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.role = 'admin' and (tg_op = 'DELETE' or new.role <> 'admin')
     and not exists (select 1 from public.staff where role = 'admin' and user_id <> old.user_id) then
    raise exception '마지막 총괄 관리자는 지울 수 없어요';
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;

commit;
