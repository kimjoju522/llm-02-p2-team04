-- 클래스 처음 값 seed 초안 (Minji, 2026-12-11) — *_공개데이터.md에서 자동 생성. 직접 고치지 말고 md를 고친 뒤 다시 만든다.
-- 다시 만들기: gongmyeong/에서 node data/tools/gen-seed.mjs
-- 먼저 baseline(classes 테이블) + hand7 seed(heritage_items 7종목 행) + 이 폴더 schema.sql이 적용돼 있어야 한다. 같은 id는 덮어쓴다(on conflict).
-- 칸: source_url 은 migrations 20261212100100, 난이도·대상·최소 인원·진행 순서·도구·재료는 20261212110300 (seed 전에 적용).
begin;

-- ===== classes/단청장_클래스_공개데이터.md =====
insert into public.classes (activity, capacity, duration_min, id, item_id, note, place, price, seed_count, source_url, starts_at, status, takeaway, title)
values ('단청장 기능 체험', null, null, 'dgmh-2026-09-dancheongjang', 'dancheongjang', '2026 토요 체험 ''전통다과와 함께하는 대구 무형유산 이야기'' (예능 공연: 심청가, 공산농요, 전통 다과). 무료·시민 누구나, 대구시 통합예약시스템 신청. 국가유산청 전수교육관 활성화사업, (사)대구광역시무형유산연합회 주관. 9월은 셋째 주', '대구무형유산전수교육관', 0, 0, 'https://www.dgmh.co.kr/~work01/view?article_id=1349', '2026-09-19 14:00+09'::timestamptz, 'closed', null, '전통다과와 함께하는 대구 무형유산 이야기 · 단청장 체험')
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  takeaway = excluded.takeaway,
  title = excluded.title;
insert into public.classes (activity, capacity, duration_min, id, item_id, level, materials, min_people, note, place, price, seed_count, source_url, starts_at, status, steps, takeaway, target, title, tools)
values ('단청 문양 안에 안료로 색을 하나씩 칠해 컵받침을 완성해요.', null, null, 'ex-dancheongjang', 'dancheongjang', '입문', array['컵받침 바탕', '붓', '안료(종류는 확인 필요)', '팔레트', '물컵', '물티슈', '테이블 보호 비닐']::text[], 3, '대상: 전 연령. 이름·하는 일·가져가는 것은 HYUNHEE 브랜치 one-day-class 기획 입력(seeds) 기준이고 보유자 확인 전이다. 일시·장소·가격·정원은 보유자·교육관과 정한 뒤 채운다', null, null, 0, null, null, 'draft', '[{"stage":"도입","minutes":"15~20","content":"단청의 뜻과 목적, 오방색, 안료와 채색 순서 설명"},{"stage":"시연","minutes":"5~10","content":"밑그림 옮기기(타분)와 채색, 선 긋기 시연"},{"stage":"실습","minutes":"40~45","content":"연한 색부터 문양 채색, 두세 번 덧칠"},{"stage":"실습","minutes":"10~15","content":"테두리 먹선·흰 선 긋기"},{"stage":"마무리","minutes":"10","content":"말리기, 포장, 사진"}]'::jsonb, '단청 문양 컵받침 1개', '전 연령', '단청 문양 컵받침 채색', array['붓으로 안료를 덜어 문양 안에 색을 칠한다', '안료는 색별 작은 병에 담아 칸 팔레트에 덜어 쓴다']::text[])
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  level = excluded.level,
  materials = excluded.materials,
  min_people = excluded.min_people,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  steps = excluded.steps,
  takeaway = excluded.takeaway,
  target = excluded.target,
  title = excluded.title,
  tools = excluded.tools;

-- ===== classes/대고장_클래스_공개데이터.md =====
insert into public.classes (activity, capacity, duration_min, id, item_id, note, place, price, seed_count, source_url, starts_at, status, takeaway, title)
values ('소형 장구 만들기', 20, null, 'bangjja-2025-02-daegojang', 'daegojang', '회당 어린이 동반 가족 20명, 추첨. 시작 시각·참가비 미확인(starts_at은 날짜만)', '대구방짜유기박물관', null, 0, 'https://www.kyongbuk.co.kr/news/articleView.html?idxno=4031928', '2025-02-22 00:00+09'::timestamptz, 'closed', null, '대고장 이해와 소형 장구 만들기')
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  takeaway = excluded.takeaway,
  title = excluded.title;
insert into public.classes (activity, capacity, duration_min, id, item_id, note, place, price, seed_count, source_url, starts_at, status, takeaway, title)
values ('대고장 기능 체험', null, null, 'dgmh-2026-06-daegojang', 'daegojang', '2026 토요 체험 ''전통다과와 함께하는 대구 무형유산 이야기'' (예능 공연: 동부민요, 흥보가, 전통 다과). 무료·시민 누구나, 대구시 통합예약시스템 신청. 국가유산청 전수교육관 활성화사업, (사)대구광역시무형유산연합회 주관', '대구무형유산전수교육관', 0, 0, 'https://www.dgmh.co.kr/~work01/view?article_id=1349', '2026-06-27 14:00+09'::timestamptz, 'closed', null, '전통다과와 함께하는 대구 무형유산 이야기 · 대고장 체험')
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  takeaway = excluded.takeaway,
  title = excluded.title;
insert into public.classes (activity, capacity, duration_min, id, item_id, level, materials, min_people, note, place, price, seed_count, source_url, starts_at, status, steps, takeaway, target, title, tools)
values ('장구통 양쪽에 가죽을 대고 끈을 꿰어 조인 뒤 매듭을 지어 미니 장구를 만들어요.', null, null, 'ex-daegojang', 'daegojang', '입문', array['미니 장구 키트(오동나무 통·소가죽 북면·조임 끈·열채)']::text[], 3, '대상: 전 연령. 이름·하는 일·가져가는 것은 HYUNHEE 브랜치 one-day-class 기획 입력(seeds) 기준이고 보유자 확인 전이다. 일시·장소·가격·정원은 보유자·교육관과 정한 뒤 채운다', null, null, 0, null, null, 'draft', '[{"stage":"도입","minutes":"15~20","content":"장구의 구조와 재료(통·가죽·줄), 가죽 다루는 과정 설명"},{"stage":"시연","minutes":"10~15","content":"가죽 올리기, 줄 꿰기와 조이기, 조율 시연"},{"stage":"실습","minutes":"20~25","content":"통에 가죽을 대고 줄을 꿰어 연결"},{"stage":"실습","minutes":"15~20","content":"줄을 당겨 조이고 매듭 짓기(마지막 조이기는 강사가 확인)"},{"stage":"실습","minutes":"15~20","content":"채 잡는 법을 배우고 기본 장단 쳐 보기"},{"stage":"마무리","minutes":"5~10","content":"소리 확인, 관리법 안내, 사진"}]'::jsonb, '미니 장구 1개', '전 연령', '미니 장구 만들기', array['장구통 양쪽에 북면(가죽)을 대고 끈을 꿰어 조인다', '끈의 매듭을 지어 마무리한다']::text[])
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  level = excluded.level,
  materials = excluded.materials,
  min_people = excluded.min_people,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  steps = excluded.steps,
  takeaway = excluded.takeaway,
  target = excluded.target,
  title = excluded.title,
  tools = excluded.tools;

-- ===== classes/모필장_클래스_공개데이터.md =====
insert into public.classes (activity, capacity, duration_min, id, item_id, note, place, price, seed_count, source_url, starts_at, status, takeaway, title)
values ('모필장 기능 체험', 22, null, 'dgmh-2026-10-mopiljang', 'mopiljang', '2026 토요 체험 ''전통다과와 함께하는 대구 무형유산 이야기'' (예능 공연: 살풀이춤, 천왕메기, 전통 다과). 무료·시민 누구나, 대구시 통합예약시스템 신청. 국가유산청 전수교육관 활성화사업, (사)대구광역시무형유산연합회 주관. 접수 10/19~10/30', '대구무형유산전수교육관', 0, 0, 'https://www.dgmh.co.kr/~work01/view?article_id=1369', '2026-10-31 14:00+09'::timestamptz, 'closed', null, '전통다과와 함께하는 대구 무형유산 이야기 · 모필장 체험')
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  takeaway = excluded.takeaway,
  title = excluded.title;
insert into public.classes (activity, capacity, duration_min, id, item_id, level, materials, min_people, note, place, price, seed_count, source_url, starts_at, status, steps, takeaway, target, title, tools)
values ('털을 빗어 고르고 실로 묶어 붓대에 붙여 나만의 붓을 만들어요.', null, null, 'ex-mopiljang', 'mopiljang', '입문', array['붓털', '종이띠', '실', '접착제', '붓대']::text[], 3, '대상: 전 연령. 이름·하는 일·가져가는 것은 HYUNHEE 브랜치 one-day-class 기획 입력(seeds) 기준이고 보유자 확인 전이다. 일시·장소·가격·정원은 보유자·교육관과 정한 뒤 채운다', null, null, 0, null, null, 'draft', '[{"stage":"도입","minutes":"10","content":"붓의 구조와 털 종류, 전체 공정 설명"},{"stage":"시연","minutes":"5~10","content":"장인의 털 고르기·정렬 시범"},{"stage":"실습","minutes":"15~20","content":"미리 준비된 털을 정렬하고 쇠빗으로 빗기"},{"stage":"실습","minutes":"15","content":"실로 묶고 붓대에 결합한 뒤 풀 먹이기"},{"stage":"마무리","minutes":"10","content":"써 보기, 말리는 방법과 관리법 안내, 사진"}]'::jsonb, '붓 1자루', '전 연령', '나만의 붓 만들기', array['털을 쇠빗으로 빗어 고른다', '종이띠로 털을 말아 실로 묶는다', '접착제로 붓대에 붙인다', '달군 송곳으로 붓대에 구멍을 낸다(대구 체험에서 쓰는지 확인 필요)']::text[])
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  level = excluded.level,
  materials = excluded.materials,
  min_people = excluded.min_people,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  steps = excluded.steps,
  takeaway = excluded.takeaway,
  target = excluded.target,
  title = excluded.title,
  tools = excluded.tools;

-- ===== classes/소목장_클래스_공개데이터.md =====
insert into public.classes (activity, capacity, duration_min, id, item_id, level, materials, min_people, note, place, price, seed_count, source_url, starts_at, status, steps, takeaway, target, title, tools)
values ('톱과 끌로 나무를 자르고 다듬은 뒤, 사포와 오일로 마감해 도마를 만들어요.', null, null, 'ex-somokjang', 'somokjang', '입문', array['재단된 판재', '끌·방망이', '사포', '식용 가능한 마감 오일(종류 확인 필요)', '작업용 장갑']::text[], 3, '대상: 학생 및 일반인. 이름·하는 일·가져가는 것은 HYUNHEE 브랜치 one-day-class 기획 입력(seeds) 기준이고 보유자 확인 전이다. 일시·장소·가격·정원은 보유자·교육관과 정한 뒤 채운다', null, null, 0, null, null, 'draft', '[{"stage":"도입","minutes":"10~20","content":"앞치마 착용과 안전 설명, 나무(수종·결) 소개, 판재 고르기"},{"stage":"시연","minutes":"10~15","content":"전통 수공구(톱·대패·끌) 쓰는 법과 재단 시연"},{"stage":"실습","minutes":"25~35","content":"밑그림을 그리고 톱으로 형태 따기, 끌로 모서리와 손잡이 다듬기"},{"stage":"실습","minutes":"35~45","content":"거친 사포에서 고운 사포 순으로 면 다듬기"},{"stage":"실습","minutes":"10","content":"오일 바르고 닦아 내기"},{"stage":"마무리","minutes":"10","content":"관리법 안내, 포장, 사진"}]'::jsonb, '나무 도마 1개', '학생 및 일반인', '소목장과 함께 만드는 나무 도마', array['톱으로 나무를 자른다', '끌과 방망이로 모서리와 손잡이 부분을 다듬는다', '사포로 면을 매끄럽게 한다', '식품에 닿는 면은 오일로 마감한다(식용 가능한 오일 종류 확인 필요)']::text[])
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  level = excluded.level,
  materials = excluded.materials,
  min_people = excluded.min_people,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  steps = excluded.steps,
  takeaway = excluded.takeaway,
  target = excluded.target,
  title = excluded.title,
  tools = excluded.tools;

-- ===== classes/조각장_클래스_공개데이터.md =====
insert into public.classes (activity, capacity, duration_min, id, item_id, note, place, price, seed_count, source_url, starts_at, status, takeaway, title)
values ('조각장 기능 체험', null, null, 'dgmh-2026-04-jogakjang', 'jogakjang', '2026 토요 체험 ''전통다과와 함께하는 대구 무형유산 이야기'' (예능 공연: 가곡, 달성하빈들소리, 전통 다과). 무료·시민 누구나, 대구시 통합예약시스템 신청. 국가유산청 전수교육관 활성화사업, (사)대구광역시무형유산연합회 주관', '대구무형유산전수교육관', 0, 0, 'https://www.dgmh.co.kr/~work01/view?article_id=1349', '2026-04-25 14:00+09'::timestamptz, 'closed', null, '전통다과와 함께하는 대구 무형유산 이야기 · 조각장 체험')
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  takeaway = excluded.takeaway,
  title = excluded.title;
insert into public.classes (activity, capacity, duration_min, id, item_id, level, materials, min_people, note, place, price, seed_count, source_url, starts_at, status, steps, takeaway, target, title, tools)
values ('작은 망치로 은판을 두드려 모양을 잡고, 이니셜을 새겨 반지로 구부려요.', null, null, 'ex-jogakjang', 'jogakjang', '입문', array['재단된 은판', '반지봉·거치대', '각인기·작은 망치', '줄·사포', '마감 코팅제']::text[], 3, '대상: 만 13세 이상. 이름·하는 일·가져가는 것은 HYUNHEE 브랜치 one-day-class 기획 입력(seeds) 기준이고 보유자 확인 전이다. 일시·장소·가격·정원은 보유자·교육관과 정한 뒤 채운다', null, null, 0, null, null, 'draft', '[{"stage":"도입","minutes":"10~20","content":"디자인 고르기, 반지 호수 재기, 공정 설명"},{"stage":"시연","minutes":"10~20","content":"은판 재단·줄질, 각인 방법 시연(땜은 전승자가 토치로 진행)"},{"stage":"실습","minutes":"50~60","content":"평평한 상태에서 각인, 반지봉에 대고 성형"},{"stage":"실습","minutes":"30~40","content":"줄·사포 다듬기와 광내기"},{"stage":"마무리","minutes":"10","content":"완성품 확인, 정리, 사진"}]'::jsonb, '은반지 1개', '만 13세 이상', '나만의 은반지 만들기', array['작은 망치로 거치대에 끼운 은반지를 두드려 모양을 잡는다', '줄과 사포로 은판 가장자리를 갈아낸다', '각인기를 망치로 쳐서 이니셜을 새긴다', '반지봉에 은판을 대고 둥글게 구부린다']::text[])
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  level = excluded.level,
  materials = excluded.materials,
  min_people = excluded.min_people,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  steps = excluded.steps,
  takeaway = excluded.takeaway,
  target = excluded.target,
  title = excluded.title,
  tools = excluded.tools;

-- ===== classes/창호장_클래스_공개데이터.md =====
insert into public.classes (activity, capacity, duration_min, id, item_id, note, place, price, seed_count, source_url, starts_at, status, takeaway, title)
values ('창호장 기능 체험', null, null, 'dgmh-2026-07-changhojang', 'changhojang', '2026 토요 체험 ''전통다과와 함께하는 대구 무형유산 이야기'' (예능 공연: 수건춤, 욱수농악, 전통 다과). 무료·시민 누구나, 대구시 통합예약시스템 신청. 국가유산청 전수교육관 활성화사업, (사)대구광역시무형유산연합회 주관', '대구무형유산전수교육관', 0, 0, 'https://www.dgmh.co.kr/~work01/view?article_id=1349', '2026-07-25 14:00+09'::timestamptz, 'closed', null, '전통다과와 함께하는 대구 무형유산 이야기 · 창호장 체험')
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  takeaway = excluded.takeaway,
  title = excluded.title;
insert into public.classes (activity, capacity, duration_min, id, item_id, level, materials, min_people, note, place, price, seed_count, source_url, starts_at, status, steps, takeaway, target, title, tools)
values ('미리 재단한 살대를 끼워 맞추고 이음 부분을 붙여 창살 무늬 냄비받침을 만들어요.', null, null, 'ex-changhojang', 'changhojang', '입문', array['재단된 창살 살대', '목공용 본드', '앞치마']::text[], 3, '대상: 전 연령. 이름·하는 일·가져가는 것은 HYUNHEE 브랜치 one-day-class 기획 입력(seeds) 기준이고 보유자 확인 전이다. 일시·장소·가격·정원은 보유자·교육관과 정한 뒤 채운다', null, null, 0, null, null, 'draft', '[{"stage":"도입","minutes":"10~15","content":"전통 창호와 문양(아자살·빗살 등)의 뜻 설명"},{"stage":"시연","minutes":"5~10","content":"살대를 못 없이 끼워 맞추는 방법 시연"},{"stage":"실습","minutes":"25~30","content":"미리 가공한 살대를 순서대로 끼워 맞춰 조립"},{"stage":"실습","minutes":"5~10","content":"이음 부분 접착과 사포 마감"},{"stage":"마무리","minutes":"5","content":"완성품 확인, 장인과 질의응답, 사진"}]'::jsonb, '창살 냄비받침 1개', '전 연령', '창살 무늬 냄비받침 만들기', array['미리 재단한 살대를 손으로 끼워 맞춘다', '목공용 본드로 이음 부분을 붙인다']::text[])
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  level = excluded.level,
  materials = excluded.materials,
  min_people = excluded.min_people,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  steps = excluded.steps,
  takeaway = excluded.takeaway,
  target = excluded.target,
  title = excluded.title,
  tools = excluded.tools;

-- ===== classes/하향주_클래스_공개데이터.md =====
insert into public.classes (activity, capacity, duration_min, id, item_id, level, materials, min_people, note, place, price, seed_count, source_url, starts_at, status, steps, takeaway, target, title, tools)
values ('미리 쪄 둔 고두밥에 누룩과 물을 섞어 술을 빚고, 집에 가져가 익혀요.', null, null, 'ex-hahyangju', 'hahyangju', '입문', array['고두밥', '누룩', '물', '발효 용기', '앞치마', '일회용 장갑']::text[], 3, '대상: 성인(만 19세 이상)만. 이름·하는 일·가져가는 것은 HYUNHEE 브랜치 one-day-class 기획 입력(seeds) 기준이고 보유자 확인 전이다. 일시·장소·가격·정원은 보유자·교육관과 정한 뒤 채운다', null, null, 0, null, null, 'draft', '[{"stage":"도입","minutes":"15~20","content":"하향주의 유래와 술이 익는 원리 설명"},{"stage":"시연","minutes":"10","content":"누룩 불리기와 버무리기 시범"},{"stage":"실습","minutes":"30~35","content":"미리 쪄서 식힌 고두밥에 누룩과 물을 넣어 버무리기"},{"stage":"실습","minutes":"10","content":"용기에 담고 이름표 붙이기"},{"stage":"마무리","minutes":"15~20","content":"집에서 익히는 방법(젓는 횟수, 거르는 시기) 안내, 포장"}]'::jsonb, '직접 빚은 술(집에서 익힘)', '성인(만 19세 이상)', '하향주 술빚기 체험', array['주최 측이 미리 쪄서 식힌 고두밥을 쓴다', '누룩·물과 고두밥을 손으로 섞어 용기에 담는다', '용기를 밀봉해 집에서 익힌다']::text[])
on conflict (id) do update set
  activity = excluded.activity,
  capacity = excluded.capacity,
  duration_min = excluded.duration_min,
  item_id = excluded.item_id,
  level = excluded.level,
  materials = excluded.materials,
  min_people = excluded.min_people,
  note = excluded.note,
  place = excluded.place,
  price = excluded.price,
  seed_count = excluded.seed_count,
  source_url = excluded.source_url,
  starts_at = excluded.starts_at,
  status = excluded.status,
  steps = excluded.steps,
  takeaway = excluded.takeaway,
  target = excluded.target,
  title = excluded.title,
  tools = excluded.tools;
commit;
