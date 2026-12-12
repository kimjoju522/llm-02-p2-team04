-- 사용자 웹 테스트 결과(7종목 id)를 quiz_logs 에 저장할 수 있게 한다.
-- 예전 제약은 'grain', 'pattern' 만 받아 'jogakjang' 같은 종목 id 가 거절됐다.
-- 권한은 바꾸지 않는다. 누구나 넣기(insert), 직원만 보기(select) 정책이 이미 있다.

alter table public.quiz_logs
  drop constraint if exists quiz_logs_result_type_check;

alter table public.quiz_logs
  add constraint quiz_logs_result_type_fkey
  foreign key (result_type) references public.heritage_items (id);
