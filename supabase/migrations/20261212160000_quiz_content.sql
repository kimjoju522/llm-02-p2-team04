-- 전생 테스트 내용(문항 6개 · 결과 7개)을 DB에 둔다. 사용자 웹 past-life/ 화면이 여기서 읽는다.
-- 내용은 오민주 minju 브랜치 past-life-test/quiz-data.js (ce4134c) 그대로다. 글을 고칠 때는 이 표를 고치면 사용자 웹에 바로 보인다.
-- 보기 형식: [보기 글, 주 점수 종목(+2), 보조 점수 종목(+1)]. 결과 순서(ord)는 동점일 때 앞쪽이 우선.
-- 굿즈 카드는 이 표가 아니라 굿즈샵과 같은 products 표에서 읽는다 (goods_story 한 줄만 여기).
-- 여러 번 돌려도 같은 결과가 나오게 if not exists · on conflict 로 쓴다.

create table if not exists public.quiz_types (
  id             text primary key references public.heritage_items(id),
  ord            int  not null,
  craft          text not null,
  level_name     text,
  modifier       text not null,
  image          text not null,
  description    text not null,
  lucky_color    text,
  lucky_item     text,
  story          text,
  hook           text,
  holders        int,
  holder_label   text,
  holders_source text,
  intro_only     boolean not null default false,
  goods_story    text,
  updated_at     timestamptz not null default now()
);

create table if not exists public.quiz_questions (
  ord        int primary key,
  question   text not null,
  mid        text,
  options    jsonb not null check (jsonb_typeof(options) = 'array'),
  updated_at timestamptz not null default now()
);

alter table public.quiz_types enable row level security;
alter table public.quiz_questions enable row level security;
revoke all on public.quiz_types, public.quiz_questions from anon, authenticated;
grant select on public.quiz_types, public.quiz_questions to anon, authenticated;
drop policy if exists quiz_types_read on public.quiz_types;
create policy quiz_types_read on public.quiz_types for select to anon, authenticated using (true);
drop policy if exists quiz_questions_read on public.quiz_questions;
create policy quiz_questions_read on public.quiz_questions for select to anon, authenticated using (true);

insert into public.quiz_types (id, ord, craft, level_name, modifier, image, description, lucky_color, lucky_item, story, hook, holders, holder_label, holders_source, intro_only, goods_story) values
  ('jogakjang', 1, '조각장', '국가무형유산', '1mm도 그냥 못 넘기는 금손', 'img/jogakjang.jpg', '남들은 지나치는 작은 차이가 당신 눈엔 보여요. 전생의 당신은 금·은·동 그릇 표면에 정으로 무늬를 새기던 사람이었어요. 그 집요함, 어디 가지 않았네요.', '은색', '작은 은반지', '정 끝을 은빛 표면에 대고, 망치로 톡, 톡.
한 번에 한 줄씩, 꽃잎 하나가 천천히 피어나요.
오랜 세월 그렇게 두드려 온 손이
오늘도 작업대 앞에 앉아 있어요.', '당신이 새기던 무늬,
지금은 누가 이어 새기고 있을까요?', 1, null, '국가유산청 자료 기준 · 공명 조사 2026.12', false, '전생에 새기던 꽃을, 이번 생엔 내 명함 위에.'),
  ('somokjang', 2, '소목장', '국가무형유산', '맡기면 끝까지 하는 믿을맨', 'img/somokjang.jpg', '일단 순서부터 세우고, 오래가는 걸 고르는 당신. 전생의 당신은 장롱·문갑·반닫이 같은 나무 가구를 짜 맞추던 사람이었어요. 주변에서 “쟤한테 맡기면 돼”라는 말, 괜히 듣는 게 아니에요.', '나뭇결 갈색', '원목 트레이', '대패가 지나갈 때마다 나뭇결이 돌돌 말려 나와요.
못 하나 없이, 홈과 촉을 맞춰 끼우면 딱.
그렇게 짠 가구는 한 집에서 몇 대를 함께 살아요.
오늘도 그 손은 나무를 맞추고 있어요.', '못 하나 없이 짜던 그 손기술,
아직 대구에 남아 있다는 걸 알았나요?', 1, null, '국가유산청 자료 기준 · 공명 조사 2026.12', false, '못 하나 없이 짜 맞추던 손기술을, 이번 생엔 내 반지 자리로.'),
  ('changhojang', 3, '창호장', '대구시 무형유산', '공간을 편안하게 만드는 무드 장인', 'img/changhojang.jpg', '당신 곁에 있으면 이상하게 마음이 편해져요. 전생의 당신은 한옥의 문과 창을 만들던 사람이었어요. 창살을 어떻게 짜느냐에 따라 방에 드는 빛이 달라졌죠.', '아침 햇살색', '은은한 무드등', '가는 나무살을 하나하나 짜 맞춰요.
해가 들면 창살 무늬가 방바닥에 그림자로 내려앉죠.
빛이 어디로 들어올지까지 생각하며 만드는 일이에요.
오늘도 그 손은 빛의 길을 내고 있어요.', '당신이 내던 빛의 길,
이제 아는 사람이 몇이나 남았을까요?', 1, null, '국가유산청 자료 기준 · 공명 조사 2026.12', false, '전생에 내던 빛의 길을, 이번 생엔 내 방 안에.'),
  ('dancheongjang', 4, '단청장', '대구시 무형유산', '회색 하루에도 색을 칠하는 사람', 'img/dancheongjang.jpg', '과감한 색 조합도 당신 손에선 어울려요. 전생의 당신은 나무로 지은 건물에 여러 색으로 무늬를 그려 넣어, 꾸미고 지키던 사람이었어요.', '초록과 주홍', '물감 팔레트', '높은 처마 아래, 고개를 젖히고 붓을 들어요.
정해진 무늬를 따라 색을 한 겹씩 올리면
나무는 비바람을 견디고, 건물은 다시 숨을 쉬어요.
오늘도 그 손은 색을 입히고 있어요.', '당신이 입히던 색,
다음엔 누가 입히게 될까요?', 1, null, '국가유산청 자료 기준 · 공명 조사 2026.12', false, '전생에 입히던 색을, 이번 생엔 읽던 책 사이에.'),
  ('daegojang', 5, '대고장', '대구시 무형유산', '등장하면 박자가 바뀌는 분위기 메이커', 'img/daegojang.jpg', '당신이 오면 조용하던 자리도 들썩여요. 전생의 당신은 나무 통에 가죽을 메워 큰 북을 만들던 사람이었어요. 사람을 모으는 그 울림, 지금도 그대로예요.', '다홍색', '공연 티켓', '커다란 나무 통에 가죽을 씌우고, 당기고 또 당겨요.
북채를 들어 한 번 울려 보면, 둥—
소리가 맞을 때까지 몇 번이고 다시 고쳐요.
오늘도 그 손은 소리를 다듬고 있어요.', '당신이 울리던 북소리,
다음 세대도 들을 수 있을까요?', 1, null, '국가유산청 자료 기준 · 공명 조사 2026.12', false, null),
  ('mopiljang', 6, '모필장', '대구시 무형유산', '조용히, 그러나 완벽하게 준비하는 사람', 'img/mopiljang.jpg', '드러나진 않아도 일이 굴러가는 건 다 당신 준비 덕분이에요. 전생의 당신은 짐승 털을 한 올 한 올 골라 묶어 붓을 만들던 사람이었어요.', '먹색', '좋은 만년필', '짐승 털을 한 올 한 올 고르고, 빗질하고, 또 골라요.
길이를 맞추고 단단히 묶어야 비로소 붓 한 자루.
글씨 쓰는 사람은 몰라도, 붓은 그 정성을 기억해요.
오늘도 그 손은 붓을 매고 있어요.', '당신이 매던 붓,
지금은 누가 매고 있는지 알고 있나요?', 1, null, '국가유산청 자료 기준 · 공명 조사 2026.12', false, '전생에 매던 붓을, 이번 생엔 가방에 달고 다녀요.'),
  ('hahyangju', 7, '하향주', '대구시 무형유산', '기다림 끝에 최고를 내놓는 호스트', 'img/hahyangju.jpg', '좋은 건 꼭 나눠야 직성이 풀리는 당신. 전생의 당신은 대구 달성에서 찹쌀로 약주, 하향주를 빚던 사람이었어요. 서두르지 않는 그 다정함이 사람을 모아요.', '연분홍', '찹쌀떡', '찹쌀을 씻어 찌고, 누룩과 섞어 항아리에 담아요.
그다음은 기다림. 서두르면 제맛이 나지 않으니까요.
그렇게 빚어 온 술의 이름이
지금도 대구의 무형유산으로 남아 있어요.', '당신이 빚던 술의 향,
기억하는 사람이 남아 있을까요?', 1, '지금 대구에서 하향주 빚는 법을 지닌 보유자', '국가유산청 자료 기준 · 공명 조사 2026.12', true, '전생에 빚던 술의 향을, 이번 생엔 좋은 사람과 나눠요.')
on conflict (id) do update set ord = excluded.ord, craft = excluded.craft, level_name = excluded.level_name, modifier = excluded.modifier, image = excluded.image,
  description = excluded.description, lucky_color = excluded.lucky_color, lucky_item = excluded.lucky_item, story = excluded.story, hook = excluded.hook,
  holders = excluded.holders, holder_label = excluded.holder_label, holders_source = excluded.holders_source, intro_only = excluded.intro_only,
  goods_story = excluded.goods_story, updated_at = now();

delete from public.quiz_questions where ord > 6;
insert into public.quiz_questions (ord, question, mid, options) values
  (1, '딱 한 가지 능력을 키울 수 있다면?', null, '[["뭐든 뚝딱 만드는 금손","jogakjang","somokjang"],["한눈에 반하게 하는 색감","dancheongjang","somokjang"],["어디서든 분위기 띄우는 흥","daegojang","dancheongjang"],["맛을 기막히게 아는 입맛","hahyangju","mopiljang"],["마음을 울리는 글솜씨","mopiljang","hahyangju"]]'::jsonb),
  (2, '친구들 사이에서 내 역할은?', null, '[["약속 잡고 판 까는 사람","daegojang","mopiljang"],["맛집 내비게이션","hahyangju","dancheongjang"],["사진·분위기 담당","changhojang","dancheongjang"],["일정·정산 담당","somokjang","changhojang"],["단톡방 공지·기록 담당","mopiljang","somokjang"]]'::jsonb),
  (3, '요즘 제일 자주 보는 영상은?', '슬슬 전생이 보이기 시작해요…', '[["손으로 뭔가 만드는 ASMR","jogakjang","dancheongjang"],["랜선 집들이·방 꾸미기","changhojang","jogakjang"],["먹방·술 리뷰","hahyangju","changhojang"],["공연 직캠","daegojang","changhojang"],["전시·그림 그리기","dancheongjang","mopiljang"]]'::jsonb),
  (4, '들으면 제일 기분 좋은 칭찬은?', null, '[["“너 진짜 금손이다”","jogakjang","somokjang"],["“역시 믿고 맡긴다”","somokjang","jogakjang"],["“너 감각 진짜 좋다”","dancheongjang","jogakjang"],["“너랑 있으면 편해”","changhojang","mopiljang"],["“너 글 진짜 잘 쓴다”","mopiljang","dancheongjang"]]'::jsonb),
  (5, '생일에 받고 싶은 선물은?', '거의 다 보여요!', '[["좋은 만년필과 다이어리","mopiljang","hahyangju"],["은은한 무드등","changhojang","mopiljang"],["오래 쓸 원목 수납함","somokjang","jogakjang"],["친구들의 깜짝 파티","daegojang","mopiljang"],["분위기 좋은 술 한 병","hahyangju","somokjang"]]'::jsonb),
  (6, '제일 같이 있기 싫은 사람은?', '마지막 질문이에요!', '[["뭐든 대충대충 하는 사람","jogakjang","hahyangju"],["약속 시간 안 지키는 사람","somokjang","changhojang"],["리액션이 하나도 없는 사람","daegojang","changhojang"],["뭐 먹냐니까 “아무거나” 하는 사람","hahyangju","jogakjang"],["취향 없이 다 똑같이 꾸미는 사람","dancheongjang","daegojang"]]'::jsonb)
on conflict (ord) do update set question = excluded.question, mid = excluded.mid, options = excluded.options, updated_at = now();

select 'types' as what, count(*) as n from public.quiz_types union all select 'questions', count(*) from public.quiz_questions;
