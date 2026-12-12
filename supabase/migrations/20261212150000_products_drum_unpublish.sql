-- 둥 DOONG(대고장 북 스피커)을 사용자 웹에서 내린다.
-- 시연 영상에서 운영 매니저 웹이 '둥'을 올리면 사용자 웹에 나타나는 모습을 보여 주려고, 처음에는 안 보이게 둔다.
-- 내용(사진·소개)은 그대로 두고 상태만 draft 로 바꾼다. 다시 보이게 하려면 status 를 'published' 로.
update public.products set status = 'draft' where id = 'drum-speaker';

select id, title, item_id, status from public.products order by created_at, id;
