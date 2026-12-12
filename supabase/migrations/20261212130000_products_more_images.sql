-- 굿즈 상세페이지 사진 더하기: 팀이 만든 상품 이미지(03_디자인/굿즈 상품 이미지) 중 웹에 없던 8장을 webp 로 옮겨 app/user/goods/ 에 두고 목록에 넣는다.
-- 첫째 사진은 목록 카드·맨 위 사진, 둘째부터는 상세페이지를 내려 읽는 동안 글 사이에 하나씩 들어간다.
-- 여러 번 돌려도 같은 결과가 나온다.
update public.products set images = array[
  'goods/changhojang_lamp.webp', 'goods/changhojang_lamp_room.webp', 'goods/changhojang_lamp_off.webp', 'goods/changhojang_lamp_wall.webp']
  where id = 'window-lamp';
update public.products set images = array[
  'goods/jogakjang_cardcase.webp', 'goods/jogakjang_cardcase_texture.webp', 'goods/jogakjang_cardcase_hand.webp', 'goods/jogakjang_cardcase_open.webp', 'goods/jogakjang_cardcase_edge.webp']
  where id = 'cardcase';
update public.products set images = array[
  'goods/daegojang_speaker.webp', 'goods/daegojang_speaker_front.webp', 'goods/daegojang_speaker_angles.webp', 'goods/daegojang_speaker_desk.webp', 'goods/daegojang_speaker_backpack.webp']
  where id = 'drum-speaker';
update public.products set images = array[
  'goods/hahyangju_set.png', 'goods/hahyangju_pour.webp', 'goods/hahyangju_table.webp', 'goods/hahyangju_gift_box.png']
  where id = 'hahyang-set';

select id, array_length(images, 1) as photos from public.products where id in ('window-lamp', 'cardcase', 'drum-speaker', 'hahyang-set') order by id;
