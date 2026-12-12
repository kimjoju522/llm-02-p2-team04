-- 손 7종목 상세 seed 초안 (Minji, 2026-12-11) — *_공개데이터.md에서 자동 생성. 직접 고치지 말고 md를 고친 뒤 다시 만든다.
-- 다시 만들기: gongmyeong/에서 node data/tools/gen-seed.mjs
-- 먼저 baseline(heritage_items 테이블) + 이 폴더 schema.sql이 적용돼 있어야 한다. 7종목 행은 없으면 새로 넣고 있으면 덮어쓴다(on conflict).
-- '내부 MVP 시연용' 사진은 외부 공개 전 재사용 허락 확인. 이미지 경로는 지금 저장소 경로.
-- 아직 supabase/migrations·seed에 넣지 않음.
begin;

-- ===== hand7/단청장_공개데이터.md =====
insert into public.heritage_items (id, name, level, national_no, daegu_no, designated_year, district, sort_order, description, detail_title, holder_name, holder_story, image_caption, image_credit, image_license, image_path, image_source_url, motif_image_caption, motif_image_credit, motif_image_license, motif_image_path, motif_image_source_url, summary, video_label, video_url, work_example, work_example_image_caption, work_example_image_credit, work_example_image_license, work_example_image_path, work_example_image_source_url, source_links)
values (
  'dancheongjang',
  '단청장',
  'daegu',
  null,
  14,
  1999,
  '중구',
  4,
  '단청장은 처마와 기둥에 놓일 무늬를 그리고, 나무에 옮겨 색을 입히는 장인이에요. 단청은 목재를 비바람에서 보호하는 역할도 해요.',
  '처마 밑에 색을 입히다',
  '전연호',
  '어릴 때 만화를 그리던 전연호는 건물에 단청을 그리는 모습을 보고 이 일을 배우기 시작했어요. 대구 단청장 보유자가 된 그는 스승의 불화 밑그림을 작업에 참고했고, 자신이 그린 단청 밑그림도 보관해 왔어요.',
  '율곡사 대웅전 처마 밑, 나란히 뻗은 나무마다 붉고 푸른 무늬가 반복돼요.',
  '국가유산청, 산청 율곡사 대웅전 처마(2015)',
  '공공누리 제1유형',
  'data/hand7/사진/단청장/국가유산청_산청율곡사대웅전_처마.jpg',
  'https://www.kogl.or.kr/recommend/recommendDivView.do?division=img&recommendIdx=613',
  '가운데 활짝 핀 연꽃에서 양옆으로 말려 퍼지는 덩굴을 따라가 보세요.',
  '한국문화정보원 문화포털, 명주사 극락전 단청(82022)',
  '공공누리 제1유형',
  'data/hand7/사진/단청장/문화포털_명주사극락전단청_82022_원시문양.png',
  'https://www.culture.go.kr/portal/cltKnw/usePtt/viewOrigin.do?did=82022&gubun=&menuNo=200059&reffer=shape',
  '전통 건축의 처마와 기둥에 색과 무늬를 그리는 장인',
  '단청 무늬 그리기 영상 보기',
  'https://www.youtube.com/watch?v=77zvFIJADI4',
  '상주 남장사의 괘불탱화 복원에 참여했어요. 괘불탱화는 사찰에서 의식을 치를 때 걸었던 큰 불화예요.',
  '상주 남장사에 전하는 괘불도 중 하나인 1788년 영산회 괘불도예요.',
  '경상북도, 상주 남장사 영산회 괘불도',
  '공공누리 제3유형(출처표시·변경금지). 원본 그대로 표시',
  'data/hand7/사진/단청장/경상북도_상주남장사_영산회괘불도_1788.jpg',
  'https://www.gb.go.kr/Main/open_contents/section/farm/page.do?cmd=2&id=002592&mnu_uid=15676',
  '[{"name":"대구역사문화대전 단청장","url":"https://daegu.grandculture.net/daegu/toc/GC40002145"},{"name":"대구무형유산전수교육관 전연호 장인 약력","url":"https://dgmh.co.kr/~dancheongjang"},{"name":"대구교육박물관 단청장 전시","url":"https://www.dge.go.kr/emuseum/cm/cntnts/cntntsView.do?cntntsId=4106&mi=4255"},{"name":"KTV 전연호 장인 인터뷰","url":"https://m.ktv.go.kr/program/again/view?content_id=635075"},{"name":"매일신문 전연호 장인 인터뷰","url":"https://www.imaeil.com/page/view/2021082208565051049"},{"name":"국립무형유산원 무형유산지식새김, 단청장 기록영상(2001) · 공공누리 제4유형","url":"https://www.iha.go.kr/service/search_all_item_view.nihc?contentid=10382&filetypeid=83136&isyoutube=N&itemid=12259&media_type=video"}]'::jsonb
)
on conflict (id) do update set
  name = excluded.name,
  level = excluded.level,
  national_no = excluded.national_no,
  daegu_no = excluded.daegu_no,
  designated_year = excluded.designated_year,
  district = excluded.district,
  sort_order = excluded.sort_order,
  description = excluded.description,
  detail_title = excluded.detail_title,
  holder_name = excluded.holder_name,
  holder_story = excluded.holder_story,
  image_caption = excluded.image_caption,
  image_credit = excluded.image_credit,
  image_license = excluded.image_license,
  image_path = excluded.image_path,
  image_source_url = excluded.image_source_url,
  motif_image_caption = excluded.motif_image_caption,
  motif_image_credit = excluded.motif_image_credit,
  motif_image_license = excluded.motif_image_license,
  motif_image_path = excluded.motif_image_path,
  motif_image_source_url = excluded.motif_image_source_url,
  summary = excluded.summary,
  video_label = excluded.video_label,
  video_url = excluded.video_url,
  work_example = excluded.work_example,
  work_example_image_caption = excluded.work_example_image_caption,
  work_example_image_credit = excluded.work_example_image_credit,
  work_example_image_license = excluded.work_example_image_license,
  work_example_image_path = excluded.work_example_image_path,
  work_example_image_source_url = excluded.work_example_image_source_url,
  source_links = excluded.source_links;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('dancheongjang', 1, '밑그림 그리기', '출초', '종이에 단청 무늬를 그려요.', 'data/hand7/사진/단청장/단청장_2001_출초_MVP.jpg', '종이에 밑그림 그리는 모습', '한경희 사진, 곽동해 글, 『중요무형문화재 제48호 단청장』, 문화재청 기획·화산문화 발행(2001). 출초·천초 167쪽, 타초(책 표기 ‘타분’) 168쪽', 'https://koreantk.com/ktkp2014/asset/pdf/original/ko/0000000000018.view#page=169', '재사용 허락 미확인 · 내부 MVP 시연용', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('dancheongjang', 2, '작은 구멍 뚫기', '천초', '흰 가루가 지나갈 수 있도록 무늬의 선을 따라 바늘로 구멍을 뚫어요.', 'data/hand7/사진/단청장/단청장_2001_천초_MVP.jpg', '종이에 구멍을 뚫는 모습', '한경희 사진, 곽동해 글, 『중요무형문화재 제48호 단청장』, 문화재청 기획·화산문화 발행(2001). 출초·천초 167쪽, 타초(책 표기 ‘타분’) 168쪽', 'https://koreantk.com/ktkp2014/asset/pdf/original/ko/0000000000018.view#page=169', '재사용 허락 미확인 · 내부 MVP 시연용', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('dancheongjang', 3, '무늬 옮기기', '타초', '나무에 댄 종이 위로 흰 가루를 톡톡 두드려요. 종이를 떼면 흰 점선이 남아요.', 'data/hand7/사진/단청장/단청장_2001_타초_MVP.jpg', '종이 위로 가루를 두드리는 손', '한경희 사진, 곽동해 글, 『중요무형문화재 제48호 단청장』, 문화재청 기획·화산문화 발행(2001). 출초·천초 167쪽, 타초(책 표기 ‘타분’) 168쪽', 'https://koreantk.com/ktkp2014/asset/pdf/original/ko/0000000000018.view#page=170', '재사용 허락 미확인 · 내부 MVP 시연용', 'https://craft.nihc.go.kr:9444/new_vod/2018-11-07_video_3d77e6fb62f54bbc9cad671f5181c6bc.mp4#t=388,399', '종이를 떼는 순간 보기 · 11초')
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('dancheongjang', 4, '색 입히기', '채화', '파랑·빨강·노랑·하양·검정을 기본으로 무늬에 색을 입혀요.', 'data/hand7/사진/단청장/국립문화유산연구원_춘천청평사_단청채색_손과붓.png', '춘천 청평사 회전문 단청 채색 작업', '국립문화유산연구원, 춘천 청평사 회전문 단청에 동록 안료 적용 모습', 'https://www.nrich.go.kr/kor/boardView.do?bbs_idx=47948&bbscd=33&menuIdx=283', '공공누리 제1유형', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

-- ===== hand7/대고장_공개데이터.md =====
insert into public.heritage_items (id, name, level, national_no, daegu_no, designated_year, district, sort_order, description, detail_title, holder_name, holder_story, image_caption, image_credit, image_license, image_path, image_source_url, summary, video_label, video_url, source_links)
values (
  'daegojang',
  '대고장',
  'daegu',
  null,
  12,
  1996,
  '북구',
  5,
  '대고장은 나무 조각을 둥글게 맞추고 가죽을 팽팽하게 당겨 큰북을 만드는 장인이에요. 두드리면 팽팽한 가죽이 떨리고 나무통에서 소리가 울려요.',
  '나무 조각이 큰북이 되기까지',
  '김종문',
  '풍물 소리를 좋아하던 김종문은 마을 풍물패의 고장 난 북을 고치며 북 만드는 일에 흥미를 느꼈어요. 북에 가죽을 씌우는 법을 두고 “옳은 음이 나도록 정도를 맞춰서 당겨줘야지”라고 했어요.',
  '2023년 대구 무형유산 행사에 전시된 김종문 장인의 큰북이에요.',
  '뉴시스 이무열 기자, 2023 대구광역시 무형문화재 제전(2023-11-21)',
  '내부 MVP 시연용. 웹 공개 재사용 허락 미확인.',
  'data/hand7/사진/대고장/뉴시스_2023대구무형문화재제전_김종문_큰북_MVP.jpg',
  'https://www.newsis.com/view/NISI20231121_0020137127',
  '나무로 통을 짜고 가죽을 씌워 큰북을 만드는 장인',
  '김종문 장인의 대고장 실연 보기',
  'https://www.youtube.com/watch?v=_FX8g0XEiLI',
  '[{"name":"한국민족문화대백과사전 대고장","url":"https://encykorea.aks.ac.kr/Article/E0014014"},{"name":"대구무형유산전수교육관 김종문 장인 약력","url":"https://dgmh.co.kr/~daegojang"},{"name":"대구 북구청 대고장 안내","url":"https://www.buk.daegu.kr/tour/index.do?menu_id=00002833"},{"name":"YTN 김종문 장인 인터뷰","url":"https://www.ytn.co.kr/_ln/0933_200612231353215338"},{"name":"대구MBC 문화요, 김종문 대고장 북 메우기","url":"https://www.youtube.com/watch?v=W522zLi5AGk"}]'::jsonb
)
on conflict (id) do update set
  name = excluded.name,
  level = excluded.level,
  national_no = excluded.national_no,
  daegu_no = excluded.daegu_no,
  designated_year = excluded.designated_year,
  district = excluded.district,
  sort_order = excluded.sort_order,
  description = excluded.description,
  detail_title = excluded.detail_title,
  holder_name = excluded.holder_name,
  holder_story = excluded.holder_story,
  image_caption = excluded.image_caption,
  image_credit = excluded.image_credit,
  image_license = excluded.image_license,
  image_path = excluded.image_path,
  image_source_url = excluded.image_source_url,
  summary = excluded.summary,
  video_label = excluded.video_label,
  video_url = excluded.video_url,
  source_links = excluded.source_links;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('daegojang', 1, '가죽 불리기', null, '소금에 절여 둔 소가죽을 물에 불려 털을 뽑아요.', 'data/hand7/사진/대고장/국립무형유산원_윤종국_가죽불리기.jpg', '물에 담긴 법고용 가죽', '국가유산청 무형유산기록관, 윤종국 악기장 ‘가죽 불리기’(사진 30352)', 'https://www.iha.go.kr/service/search_all_item_view.nihc?content_type_=GT01000001&contentid=10376&filetypeid=257537&itemid=30352&media_type=image', '공공누리 제4유형 · 출처표시·비상업·변경금지', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('daegojang', 2, '가죽 다듬기', null, '도구로 가죽 안쪽의 기름을 긁어내요.', 'data/hand7/사진/대고장/국악방송_북제작_가죽기름제거_MVP.jpg', '가죽 안쪽의 기름을 긁어내는 손', '국악방송 《우리악기 톺아보기 · 북》, PDF 26쪽 ‘기름 떼는 과정’', 'https://www.igbf.kr/DataFiles/App/PDF/buk_kr_link.pdf#page=26', '자료집에 실린 사진을 추출해 내부 MVP 시연용으로 저장. 개별 사진의 웹 공개 재사용 허락 미확인.', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('daegojang', 3, '북의 몸통 짜기', '살잡기와 통세우기', '말린 나무 조각을 맞춰 둥근 북통을 만들어요.', 'data/hand7/사진/대고장/대구북구_대고장_작업실.png', '가죽을 씌우기 전의 북통', '대구광역시 북구, 시도문화유산 사진의 대고장 사진', 'https://www.data.go.kr/data/15114010/fileData.do', '공공데이터포털 이용허락범위 제한 없음. 사진 촬영일은 미확인.', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('daegojang', 4, '북통 마감하기', null, '북통 표면을 매끈하게 다듬고 색과 무늬를 입혀요.', 'data/hand7/사진/대고장/국립무형유산원_윤종국_북통단청.jpg', '북통 무늬에 색을 입히는 손', '국가유산청 무형유산기록관, 윤종국 악기장 ‘단청 하기’(사진 30405)', 'https://www.iha.go.kr/service/search_all_item_view.nihc?content_type_=GT01000001&contentid=10376&filetypeid=257564&itemid=30405&media_type=image', '공공누리 제4유형 · 출처표시·비상업·변경금지', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('daegojang', 5, '가죽 씌우기', '북 메우기', '불린 가죽을 북통에 얹고 가장자리를 팽팽하게 당겨 조여요.', 'data/hand7/사진/대고장/국가유산_01.jpg', '북면의 가죽 가장자리를 손질하는 모습', null, null, null, 'https://www.youtube.com/watch?v=W522zLi5AGk&t=137s', '북소리 듣기')
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

-- ===== hand7/모필장_공개데이터.md =====
insert into public.heritage_items (id, name, level, national_no, daegu_no, designated_year, district, sort_order, description, detail_title, holder_name, holder_story, image_caption, image_credit, image_license, image_path, image_source_url, summary, work_example, source_links)
values (
  'mopiljang',
  '모필장',
  'daegu',
  null,
  15,
  2004,
  '달서구',
  6,
  '붓끝을 자세히 보면 여러 겹의 털이 모여 있어요. 모필장은 길이와 성질이 다른 털을 골라 속부터 겉까지 겹쳐요. 이렇게 만든 붓촉을 붓대에 꽂아 한 자루를 완성해요.',
  '털을 겹겹이 모아 붓끝을 세우다',
  '이인훈',
  '이인훈의 할아버지는 3·1운동 때 서울로 몸을 피했다가 그곳에서 붓 만드는 법을 배웠어요. 그 솜씨가 아버지를 거쳐 이인훈에게 이어졌어요. "좋은 붓은 효자보다 낫다"는 말을 마음에 두고, 한창때는 하루 50여 자루의 붓을 맸어요.',
  '붓걸이에 크고 작은 붓이 나란히 걸려 있어요. 붓끝마다 털의 색과 길이가 조금씩 달라요.',
  '대구무형유산전수교육관, 모필장 페이지 붓걸이에 걸린 붓',
  '재사용 허락 미확인 · 내부 MVP 시연용',
  'data/hand7/사진/모필장/전수교육관_01.jpg',
  'https://dgmh.co.kr/~mopiljang',
  '동물의 털을 골라 글씨와 그림에 쓰는 붓을 만드는 장인',
  '드라마 ''바람의 화원''과 ''홍천기'', 영화 ''미인도''에 쓰인 붓을 만들었어요. 말 100마리가 넘는 꼬리털로 길이 2m, 무게 55kg이 넘는 큰 붓을 맨 적도 있어요.',
  '[{"name":"국가유산청 모필장 종목 설명","url":"https://www.khs.go.kr/cha/SearchKindOpenapiDt.do?ccbaKdcd=22&ccbaAsno=0000150000000&ccbaCtcd=22"},{"name":"대구무형유산전수교육관 모필장 이인훈 장인 약력","url":"https://dgmh.co.kr/~mopiljang"},{"name":"매일신문 모필장 지정 기사(2004)","url":"https://www.imaeil.com/page/view/2004063009141457912"},{"name":"매일신문 이인훈 장인 인터뷰(2008)","url":"https://www.imaeil.com/page/view/2008112008415165154"},{"name":"서울신문 문방사우 기사(2005)","url":"https://m.seoul.co.kr/news/2005/10/11/20051011020001"}]'::jsonb
)
on conflict (id) do update set
  name = excluded.name,
  level = excluded.level,
  national_no = excluded.national_no,
  daegu_no = excluded.daegu_no,
  designated_year = excluded.designated_year,
  district = excluded.district,
  sort_order = excluded.sort_order,
  description = excluded.description,
  detail_title = excluded.detail_title,
  holder_name = excluded.holder_name,
  holder_story = excluded.holder_story,
  image_caption = excluded.image_caption,
  image_credit = excluded.image_credit,
  image_license = excluded.image_license,
  image_path = excluded.image_path,
  image_source_url = excluded.image_source_url,
  summary = excluded.summary,
  work_example = excluded.work_example,
  source_links = excluded.source_links;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('mopiljang', 1, '털 고르기', null, '붓에 쓸 털을 골라 필요한 길이로 자르고 섞어요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('mopiljang', 2, '털 다듬기', null, '털을 물에 적시고 결이 거꾸로 난 털을 골라낸 뒤 말려요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('mopiljang', 3, '붓촉 만들기', null, '속털, 중간털, 겉털을 차례로 겹쳐 붓끝의 모양을 잡아요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('mopiljang', 4, '붓대에 꽂기', null, '삐져나온 털을 정리하고 대나무 붓대에 촉을 끼워요.', 'data/hand7/사진/모필장/전수교육관_02.jpg', '붓대에 촉을 끼워 완성한 붓 네 자루', '대구무형유산전수교육관, 모필장 페이지 완성한 붓 네 자루', 'https://dgmh.co.kr/~mopiljang', '재사용 허락 미확인 · 내부 MVP 시연용', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

-- ===== hand7/소목장_공개데이터.md =====
insert into public.heritage_items (id, name, level, national_no, daegu_no, designated_year, district, sort_order, description, detail_title, holder_name, holder_story, image_caption, image_credit, image_license, image_path, image_source_url, summary, work_example, work_example_image_caption, work_example_image_credit, work_example_image_license, work_example_image_path, work_example_image_source_url, source_links)
values (
  'somokjang',
  '소목장',
  'national',
  55,
  null,
  1975,
  null,
  2,
  '반닫이나 작은 나무함을 보면 나뭇결이 무늬처럼 드러나요. 소목장은 결이 좋은 나무를 골라 판을 내고, 맞닿는 부분을 깎아 가구를 짜요. 나무판끼리 꼭 맞물리게 하는 게 이 작업의 특징이에요.',
  '나뭇결이 무늬가 되는 가구',
  '엄태조',
  '살림을 돕고 싶었던 열네 살 엄태조는 목공소에 들어가 3년 동안 목수 일을 익혔어요. 그 뒤 서울의 소목장 강대규를 찾아가 나무를 짜 맞추는 전통 기법을 배웠어요. 2011년에는 50년 목공예 인생을 담은 초대전을 열었어요.',
  '검은 쇠 장식 사이로 나뭇결이 물결처럼 번지는 반닫이예요.',
  '국가유산청, 소목장 ‘반닫이’',
  '공공누리 제1유형',
  'data/hand7/사진/소목장/국가유산_12.jpg',
  'https://www.khs.go.kr/cha/SearchImageOpenapi.do?ccbaKdcd=17&ccbaAsno=0000550000000&ccbaCtcd=ZZ',
  '나무를 짜 맞춰 가구와 생활 소품을 만드는 장인',
  '합천 해인사 장경판전에서 팔만대장경 목판과 목판을 얹는 선반을 보수했고, 예천 용문사 대장전의 윤장대도 고쳤어요. 반닫이와 약장, 의걸이장 같은 생활 가구도 만들었어요.',
  '해인사 장경판전 안, 나무 선반마다 팔만대장경 목판이 빼곡히 꽂혀 있어요. 엄태조 장인은 이 선반과 목판을 보수하는 데 참여했어요.',
  '국가유산청, 해인사 대장경판(합천 해인사 장경판전)',
  '공공누리 제1유형',
  'data/hand7/사진/소목장/국가유산청_해인사대장경판_판가.jpg',
  'https://www.khs.go.kr/cha/SearchImageOpenapi.do?ccbaKdcd=11&ccbaAsno=0000520000000&ccbaCtcd=38',
  '[{"name":"국가유산청 소목장","url":"https://www.khs.go.kr/cha/SearchKindOpenapiDt.do?ccbaKdcd=17&ccbaAsno=0000550000000&ccbaCtcd=ZZ"},{"name":"대구무형유산전수교육관 엄태조 장인 약력","url":"https://www.khs.go.kr/cha/SearchImageOpenapi.do?ccbaKdcd=11&ccbaAsno=0000520000000&ccbaCtcd=38"},{"name":"국가유산포털 소목장 보유자","url":"https://www.heritage.go.kr/heri/cul/selectJunsList.do?ccjuKdcd=17&ccjuAsno=0000550000000&ccjuCtcd=ZZ"},{"name":"경북매일 엄태조 장인 인터뷰","url":"https://kbmaeil.com/article/202103090301268"},{"name":"매일신문 엄태조 ''50년 목공예 인생'' 초대전","url":"https://www.imaeil.com/page/view/2011080407394826135"}]'::jsonb
)
on conflict (id) do update set
  name = excluded.name,
  level = excluded.level,
  national_no = excluded.national_no,
  daegu_no = excluded.daegu_no,
  designated_year = excluded.designated_year,
  district = excluded.district,
  sort_order = excluded.sort_order,
  description = excluded.description,
  detail_title = excluded.detail_title,
  holder_name = excluded.holder_name,
  holder_story = excluded.holder_story,
  image_caption = excluded.image_caption,
  image_credit = excluded.image_credit,
  image_license = excluded.image_license,
  image_path = excluded.image_path,
  image_source_url = excluded.image_source_url,
  summary = excluded.summary,
  work_example = excluded.work_example,
  work_example_image_caption = excluded.work_example_image_caption,
  work_example_image_credit = excluded.work_example_image_credit,
  work_example_image_license = excluded.work_example_image_license,
  work_example_image_path = excluded.work_example_image_path,
  work_example_image_source_url = excluded.work_example_image_source_url,
  source_links = excluded.source_links;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('somokjang', 1, '나무판 만들기', null, '나뭇결을 살펴보고 톱으로 얇게 켜요.', 'data/hand7/사진/소목장/국가유산_13.jpg', '톱으로 나무판을 켜는 손', '국가유산청, 소목장 ‘쌈질켜기’', 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1273600550000', '공공누리 제4유형 · 출처표시·비상업·변경금지', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('somokjang', 2, '표면 다듬기', null, '톱으로 켠 판을 대패로 평평하게 다듬어요.', 'data/hand7/사진/소목장/국가유산_14.jpg', '대패로 판 가장자리를 다듬는 손', '국가유산청, 소목장 ‘둥글게 두루마리 대패질 하기’', 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1273600550000', '공공누리 제4유형 · 출처표시·비상업·변경금지', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('somokjang', 3, '나무 짜 맞추기', null, '판끼리 맞물리도록 가장자리를 깎아 끼워요.', 'data/hand7/사진/소목장/국가유산_15.jpg', '비스듬히 깎은 두 나무를 맞춰 보는 손', '국가유산청, 소목장 ‘연귀 맞추기’', 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1273600550000', '공공누리 제4유형 · 출처표시·비상업·변경금지', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('somokjang', 4, '조여서 고정하기', null, '맞춘 부분이 움직이지 않도록 조임쇠로 잡아 둬요.', 'data/hand7/사진/소목장/국가유산_18.jpg', '짜 맞춘 가구를 조임쇠로 잡아 둔 모습', '국가유산청, 소목장 ‘조임쇠로 고정’', 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1273600550000', '공공누리 제4유형 · 출처표시·비상업·변경금지', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('somokjang', 5, '쇠 장식 달기', '장석', '손잡이로 쓰는 고리 같은 쇠 장식을 달아요.', 'data/hand7/사진/소목장/국가유산_16.jpg', '나무판에 쇠고리를 끼우는 손', '국가유산청, 소목장 ‘고리달기’', 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1273600550000', '공공누리 제4유형 · 출처표시·비상업·변경금지', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

-- ===== hand7/조각장_공개데이터.md =====
insert into public.heritage_items (id, name, level, national_no, daegu_no, designated_year, district, sort_order, description, detail_title, holder_name, holder_story, image_caption, image_credit, image_license, image_path, image_source_url, summary, video_label, video_url, work_example, source_links)
values (
  'jogakjang',
  '조각장',
  'national',
  35,
  null,
  1970,
  null,
  1,
  '금속에 가느다란 선을 새길 때는 끝이 뾰족한 쇠 도구인 정을 망치로 조금씩 두드려요. 파낸 홈에 은실을 눌러 넣으면 바탕 금속과 다른 색의 선이 나타나요. 이런 장식 기법을 상감이라고 해요.',
  '금속 위에 은빛 선을 새기다',
  '김용운',
  '1976년 기능올림픽을 준비하던 김용운은 신라 금귀걸이를 고치다 그만 녹여 버렸어요. 그 일을 계기로 옛 귀걸이 만드는 법을 파고들어 3년 만에 다시 만들어 냈어요. 스승 송재환에게 스무 해 가까이 상감입사를 배운 그는 2017년 국가 조각장 보유자가 됐어요.',
  '은빛 화병에는 검은 덩굴과 대나무가, 검은 호리병에는 금빛 사슴과 소나무가 새겨져 있어요.',
  '국가유산청, 조각장 오동입사 은제화병과 표형병',
  '공공누리 제1유형',
  'data/hand7/사진/조각장/국가유산_09.jpg',
  'https://www.khs.go.kr/cha/SearchImageOpenapi.do?ccbaKdcd=17&ccbaAsno=0000350000000&ccbaCtcd=ZZ',
  '정과 망치로 금속에 무늬를 새기는 장인',
  '김용운 조각장 실연 보기',
  'https://www.youtube.com/watch?v=lgjzyL-mqmI',
  '가야와 신라의 금속 유물 150여 점을 재현하고 복원했어요. 국보 금관도 그중 하나예요. 봉황 장식 향로처럼 무늬와 형태가 어우러진 작품도 만들었어요.',
  '[{"name":"국가유산청 조각장 종목 설명","url":"https://www.khs.go.kr/cha/SearchKindOpenapiDt.do?ccbaKdcd=17&ccbaAsno=0000350000000&ccbaCtcd=ZZ"},{"name":"국가유산포털 조각장 보유자 정보","url":"https://www.heritage.go.kr/heri/cul/selectJunsList.do?ccjuKdcd=17&ccjuAsno=0000350000000&ccjuCtcd=ZZ"},{"name":"대구무형유산전수교육관 김용운 장인 약력","url":"https://dgmh.co.kr/~jogakjang"},{"name":"매일신문 김용운 장인 인터뷰","url":"https://www.imaeil.com/page/view/2020101115413319072"},{"name":"국가유산청 조각장 과정 사진","url":"https://www.khs.go.kr/cha/SearchImageOpenapi.do?ccbaKdcd=17&ccbaAsno=0000350000000&ccbaCtcd=ZZ"}]'::jsonb
)
on conflict (id) do update set
  name = excluded.name,
  level = excluded.level,
  national_no = excluded.national_no,
  daegu_no = excluded.daegu_no,
  designated_year = excluded.designated_year,
  district = excluded.district,
  sort_order = excluded.sort_order,
  description = excluded.description,
  detail_title = excluded.detail_title,
  holder_name = excluded.holder_name,
  holder_story = excluded.holder_story,
  image_caption = excluded.image_caption,
  image_credit = excluded.image_credit,
  image_license = excluded.image_license,
  image_path = excluded.image_path,
  image_source_url = excluded.image_source_url,
  summary = excluded.summary,
  video_label = excluded.video_label,
  video_url = excluded.video_url,
  work_example = excluded.work_example,
  source_links = excluded.source_links;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('jogakjang', 1, '밑그림 그리기', null, '금속판 위에 새길 무늬를 그려요.', 'data/hand7/사진/조각장/국가유산_13.jpg', '금속판과 종이에 그린 덩굴무늬 밑그림', '국가유산청, 조각장 밑그림 그리기', 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1271100350000', '공공누리 제4유형(출처표시·상업적 이용금지·변경금지)', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('jogakjang', 2, '금속판 붙이기', '감탕', '작업할 금속판을 감탕이라는 접착 재료에 붙여요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('jogakjang', 3, '무늬 새기기', '조이', '정을 망치로 톡톡 두드려 밑그림을 따라 선을 새겨요.', 'data/hand7/사진/조각장/국가유산_07.jpg', '정을 망치로 두드려 무늬를 새기는 손', '국가유산청, 조각장 촛정으로 평조각하는 무늬 새기기', 'https://www.khs.go.kr/cha/SearchImageOpenapi.do?ccbaKdcd=17&ccbaAsno=0000350000000&ccbaCtcd=ZZ', '공공누리 제1유형', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('jogakjang', 4, '은실 넣기', '상감', '새긴 홈에 은실을 넣고 빠지지 않도록 다져요.', 'data/hand7/사진/조각장/국가유산_16.jpg', '새긴 홈에 은실을 눌러 넣는 손', '국가유산청, 조각장 선상감 하기(은사입히기)', 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=1271100350000', '공공누리 제4유형(출처표시·상업적 이용금지·변경금지)', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('jogakjang', 5, '표면 다듬기', null, '줄로 금속 표면을 고르게 다듬어요.', 'data/hand7/사진/조각장/국가유산_08.jpg', '줄로 금속함 뚜껑을 고르게 다듬는 모습', '국가유산청, 조각장 입사된 표면을 줄질하기', 'https://www.khs.go.kr/cha/SearchImageOpenapi.do?ccbaKdcd=17&ccbaAsno=0000350000000&ccbaCtcd=ZZ', '공공누리 제1유형', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

-- ===== hand7/창호장_공개데이터.md =====
insert into public.heritage_items (id, name, level, national_no, daegu_no, designated_year, district, sort_order, description, detail_title, holder_name, holder_story, image_caption, image_credit, image_license, image_path, image_source_url, summary, video_label, video_url, work_example, work_example_image_caption, work_example_image_credit, work_example_image_license, work_example_image_path, work_example_image_source_url, source_links)
values (
  'changhojang',
  '창호장',
  'daegu',
  null,
  17,
  2012,
  '동구',
  3,
  '한옥 창문을 가까이 보면 가는 나무 막대가 가로세로로 맞물려 있어요. 그 막대를 문살이라고 해요. 창호장은 살의 간격을 맞추고 바깥 틀에 끼워 문짝을 만들어요. 꽃살문에는 살마다 꽃무늬를 새겨요.',
  '가는 살이 맞물려 문이 되다',
  '이종한',
  '1963년, 초등학교를 마친 이종한은 대학 실습공장 심부름꾼 자리에 지원했는데 배치된 곳이 목공소였어요. 그렇게 우연히 시작한 나무 일로 스승 백종한 곁에서 15년을 배웠고, 대구에 창호장 종목이 생기면서 첫 보유자가 됐어요. 지금도 문화유산 현장에서 옛 대문 고치는 법을 알리고 있어요.',
  '살마다 꽃을 새겨 맞물린 꽃살문 두 짝이에요. 꽃 사이로 빛이 들어와요.',
  '대구무형유산전수교육관, 창호장 꽃살문',
  '재사용 허락 미확인 · 내부 MVP 시연용',
  'data/hand7/사진/창호장/전수교육관_01.jpg',
  'https://dgmh.co.kr/~changhojang',
  '나무 살을 짜 맞춰 한옥의 문과 창을 만드는 장인',
  '이종한 창호장 실연 보기',
  'https://www.youtube.com/watch?v=-D1OvMNT5KI',
  '영주 성혈사 나한전의 꽃살무늬 창호를 2010년에 복원했어요. 합천 해인사 장경판전과 상주 수암종택의 창호도 손봤어요.',
  '성혈사 나한전 문에는 살마다 꽃잎을 새겨, 꽃이 그물처럼 이어져요.',
  '국가유산청, 영주 성혈사 나한전 꽃살문(소슬빗 꽃살)',
  '공공누리 제1유형',
  'data/hand7/사진/창호장/국가유산청_성혈사나한전_꽃살문.jpg',
  'https://www.khs.go.kr/cha/SearchImageOpenapi.do?ccbaKdcd=12&ccbaAsno=0008320000000&ccbaCtcd=37',
  '[{"name":"국가유산청 창호장 종목 설명","url":"https://www.khs.go.kr/cha/SearchKindOpenapiDt.do?ccbaKdcd=22&ccbaAsno=0000170000000&ccbaCtcd=22"},{"name":"대구무형유산전수교육관 창호장","url":"https://dgmh.co.kr/~changhojang"},{"name":"매일신문 이종한 창호장 인터뷰","url":"https://www.imaeil.com/page/view/2012021807335484952"},{"name":"국립민속박물관 한국민속대백과사전 ''창호''","url":"https://folkency.nfm.go.kr/topic/detail/12179"}]'::jsonb
)
on conflict (id) do update set
  name = excluded.name,
  level = excluded.level,
  national_no = excluded.national_no,
  daegu_no = excluded.daegu_no,
  designated_year = excluded.designated_year,
  district = excluded.district,
  sort_order = excluded.sort_order,
  description = excluded.description,
  detail_title = excluded.detail_title,
  holder_name = excluded.holder_name,
  holder_story = excluded.holder_story,
  image_caption = excluded.image_caption,
  image_credit = excluded.image_credit,
  image_license = excluded.image_license,
  image_path = excluded.image_path,
  image_source_url = excluded.image_source_url,
  summary = excluded.summary,
  video_label = excluded.video_label,
  video_url = excluded.video_url,
  work_example = excluded.work_example,
  work_example_image_caption = excluded.work_example_image_caption,
  work_example_image_credit = excluded.work_example_image_credit,
  work_example_image_license = excluded.work_example_image_license,
  work_example_image_path = excluded.work_example_image_path,
  work_example_image_source_url = excluded.work_example_image_source_url,
  source_links = excluded.source_links;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('changhojang', 1, '나무 자르기', null, '잘 말린 나무를 문이나 창의 치수에 맞춰 잘라요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('changhojang', 2, '바깥 틀 짜기', null, '틀의 모서리가 서로 꼭 맞도록 홈과 끼울 부분을 깎아요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('changhojang', 3, '문살 다듬기', null, '살의 두께를 맞춰 다듬고, 꽃살문을 만들 때는 무늬를 새겨요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('changhojang', 4, '문살과 틀 조립하기', null, '가로세로 살을 맞물리게 짜고 바깥 틀에 끼워요.', 'data/hand7/사진/창호장/국가유산_01.jpg', '작업대 위에서 꽃살을 맞추는 모습', '국가유산청 국가유산포털, 창호장 이종한', 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=2222200170000', '공공누리 제4유형(출처표시·상업적 이용금지·변경금지) · 내부 MVP 시연용', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('changhojang', 5, '문 달고 한지 바르기', null, '완성한 문짝을 달고 창호지를 발라요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;

-- ===== hand7/하향주_공개데이터.md =====
insert into public.heritage_items (id, name, level, national_no, daegu_no, designated_year, district, sort_order, description, detail_title, holder_name, holder_story, image_caption, image_credit, image_license, image_path, image_source_url, summary, work_example, source_links)
values (
  'hahyangju',
  '하향주',
  'daegu',
  null,
  11,
  1996,
  '달성군',
  7,
  '하향주는 찹쌀을 주재료로 빚는 대구의 전통 술이에요. 누룩으로 발효를 시작한 뒤 찹쌀을 한 번 더 보태고, 술이 충분히 익으면 맑은 부분을 떠내요. 은은한 향은 연꽃에 비유되기도 해요.',
  '찹쌀 한 줌이 맑은 술이 되기까지',
  '박환희',
  '대대로 며느리에게 이어져 온 이 집안의 술을, 미국에서 고향 달성으로 돌아온 박환희가 어머니에게서 이어받았어요. 한동안 빚기를 멈췄지만, 새 제조 시설을 마련해 다시 하향주를 빚기 시작했어요.',
  '커다란 술독 앞에서 술 빚을 재료를 손으로 꼭꼭 매만져요.',
  '국가유산청 국가유산포털, 하향주 사진',
  '공공누리 제4유형(출처표시·비상업·변경금지)',
  'data/hand7/사진/하향주/국가유산_01.jpg',
  'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaCpno=2222200110000',
  '대구 달성에서 찹쌀과 누룩으로 빚어 온 전통 약주',
  '2016년부터 3년 연속 대한민국 명가 명품 대상을 받았고, 2019년에는 브뤼셀 국제 식음료품평회에서 국제우수미각상을 받았어요.',
  '[{"name":"국가유산청 하향주","url":"https://www.khs.go.kr/cha/SearchKindOpenapiDt.do?ccbaKdcd=22&ccbaAsno=0000110000000&ccbaCtcd=22"},{"name":"대구무형유산전수교육관 박환희 장인 약력","url":"https://dgmh.co.kr/~hahyangju"},{"name":"한국민족문화대백과사전 하향주","url":"https://encykorea.aks.ac.kr/Article/E0060739"},{"name":"매일신문 하향주 기사(2002)","url":"https://www.imaeil.com/page/view/2002090914530495432"},{"name":"영남일보 박환희 장인 기사(2022)","url":"https://www.yeongnam.com/web/view.php?key=20220705010000510"},{"name":"하향주 누리집 박환희 보유자 글","url":"https://hahyangju.imweb.me/"},{"name":"하향주 새 누리집","url":"https://hahyang-ju.imweb.me/"}]'::jsonb
)
on conflict (id) do update set
  name = excluded.name,
  level = excluded.level,
  national_no = excluded.national_no,
  daegu_no = excluded.daegu_no,
  designated_year = excluded.designated_year,
  district = excluded.district,
  sort_order = excluded.sort_order,
  description = excluded.description,
  detail_title = excluded.detail_title,
  holder_name = excluded.holder_name,
  holder_story = excluded.holder_story,
  image_caption = excluded.image_caption,
  image_credit = excluded.image_credit,
  image_license = excluded.image_license,
  image_path = excluded.image_path,
  image_source_url = excluded.image_source_url,
  summary = excluded.summary,
  work_example = excluded.work_example,
  source_links = excluded.source_links;

insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('hahyangju', 1, '누룩 띄우기', null, '술을 발효시키는 데 쓸 누룩을 만들어 띄워요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('hahyangju', 2, '첫 술 담그기', '밑술', '쌀과 누룩으로 발효를 시작해요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('hahyangju', 3, '찹쌀 보태기', '덧술', '발효 중인 밑술에 찹쌀을 더해 한 번 더 담가요.', 'data/hand7/사진/하향주/하향주누리집_고두밥_MVP.jpg', '찐 쌀을 손으로 헤치는 모습', '하향주 누리집(hahyang-ju.imweb.me) OUR ORIGIN 사진', 'https://hahyang-ju.imweb.me/', '재사용 허락 미확인 · 내부 MVP 시연용', null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('hahyangju', 4, '술 익히기', null, '술이 충분히 익을 때까지 시간을 두고 숙성해요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
insert into public.heritage_steps (item_id, step_no, easy_title, term, body, image_path, image_alt, image_credit, image_source_url, image_license, video_url, video_label)
values ('hahyangju', 5, '맑은 술 떠내기', null, '술이 익으면 위쪽의 맑은 부분을 떠내요.', null, null, null, null, null, null, null)
on conflict (item_id, step_no) do update set easy_title = excluded.easy_title, term = excluded.term, body = excluded.body, image_path = excluded.image_path, image_alt = excluded.image_alt, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, image_license = excluded.image_license, video_url = excluded.video_url, video_label = excluded.video_label;
commit;
