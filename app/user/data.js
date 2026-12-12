/* 사용자 웹 데이터. Supabase 를 연결하면 이 파일 대신 게시된 행을 읽는다.
   확인되지 않은 가격·일정·지정 연도는 넣지 않는다.
   전생 테스트 문항·결과는 past-life/ 와 Supabase quiz_types·quiz_questions 에 있다. */
window.DATA = {
  items: [
    { id: 'jogakjang', name: '조각장', one: '금속에 무늬를 새기는 사람',
      keep: '각인 키링·명함 케이스',
      desc: '조각장은 한 점 한 점 두드리고 새겨 금속에 무늬를 만들어요.',
      glyph: '彫', color: '#6b7280' },
    { id: 'somokjang', name: '소목장', one: '나무를 짜 맞춰 가구와 소품을 만드는 사람',
      keep: '짜맞춤 미니 함·트레이',
      desc: '소목장은 나무의 결을 읽고 치수를 맞춰 하나씩 짜 맞춰요.',
      glyph: '木', color: '#8a5a33' },
    { id: 'changhojang', name: '창호장', one: '한옥의 문과 창을 짜는 사람',
      keep: '문살 조명',
      desc: '창호장은 나무 살을 엮어 빛과 바람이 드나드는 문과 창을 만들어요.',
      glyph: '窓', color: '#9a6f12' },
    { id: 'dancheongjang', name: '단청장', one: '건물과 물건에 색과 무늬를 그려 입히는 사람',
      keep: '단청 키링·파우치',
      desc: '단청장은 여러 색을 겹쳐 건물과 물건에 무늬를 그려요.',
      glyph: '彩', color: '#2f7a52' },
    { id: 'daegojang', name: '대고장', one: '가죽을 씌워 큰 북을 만드는 사람',
      keep: '북 모양 스피커',
      desc: '대고장은 나무 통에 가죽을 팽팽히 씌워 큰 북을 만들어요.',
      glyph: '鼓', color: '#b8332a' },
    { id: 'mopiljang', name: '모필장', one: '동물의 털로 붓을 만드는 사람',
      keep: '합격 붓 키트',
      desc: '모필장은 털을 고르고 다듬어 붓 한 자루를 매요.',
      glyph: '筆', color: '#2f5f9e' },
    { id: 'hahyangju', name: '하향주', one: '연꽃 향의 이름을 가진 전통 술',
      keep: '연꽃 컵받침',
      desc: '하향주는 시간을 들여 빚는 대구의 전통 술이에요.',
      glyph: '香', color: '#7a5aa6', alcohol: true }
  ],

  /* example: true 는 화면에 '예시' 로 표시한다. 매니저 웹에서 게시한 클래스로 바뀐다. */
  classes: [
    { id: 'ex-jogakjang', item: 'jogakjang', example: true, name: '조각장 원데이 클래스 · 내 글자 새기기',
      intro: '작은 금속판에 지키고 싶은 글자나 무늬를 새겨 보는 체험이에요.',
      points: ['처음 해 보는 분도 참여할 수 있게', '새긴 결과물은 가져가기', '공명인 이야기 함께 듣기'] },
    { id: 'ex-somokjang', item: 'somokjang', example: true, name: '소목장 원데이 클래스 · 짜맞춤 미니 함 만들기',
      intro: '나무 조각을 짜 맞춰 작은 함을 만드는 체험이에요.',
      points: ['도구 쓰는 법부터 차근차근', '만든 함은 가져가기', '공명인 이야기 함께 듣기'] },
    { id: 'ex-changhojang', item: 'changhojang', example: true, name: '창호장 원데이 클래스 · 작은 문살 짜기',
      intro: '나무 살을 하나씩 맞춰 손바닥만 한 문살을 만드는 체험이에요.',
      points: ['도구 쓰는 법부터 차근차근', '만든 문살은 가져가기', '공명인 이야기 함께 듣기'] },
    { id: 'ex-dancheongjang', item: 'dancheongjang', example: true, name: '단청장 원데이 클래스 · 단청 색 입히기',
      intro: '밑그림 위에 색을 하나씩 올려 보는 체험이에요. 그림에 자신 없어도 괜찮아요.',
      points: ['색 고르는 법부터 차근차근', '색 입힌 결과물은 가져가기', '공명인 이야기 함께 듣기'] },
    { id: 'ex-daegojang', item: 'daegojang', example: true, name: '대고장 원데이 클래스 · 미니 북 만들기',
      intro: '작은 통에 가죽을 씌워 손 위에 올라가는 북을 만드는 체험이에요.',
      points: ['가죽 당기는 법부터 차근차근', '만든 북은 가져가기', '공명인 이야기 함께 듣기'] },
    { id: 'ex-mopiljang', item: 'mopiljang', example: true, name: '모필장 원데이 클래스 · 내 붓 매기',
      intro: '털을 고르고 묶어 나만의 작은 붓을 만드는 체험이에요.',
      points: ['털 고르는 법부터 차근차근', '만든 붓은 가져가기', '공명인 이야기 함께 듣기'] },
    { id: 'ex-hahyangju', item: 'hahyangju', example: true, name: '하향주 원데이 클래스 · 빚는 이야기 (성인)',
      intro: '술을 빚고 익히는 과정을 이야기로 만나는 시간이에요. 성인만 참여해요.',
      points: ['성인만 참여', '마시지 않아도 참여할 수 있게', '공명인 이야기 함께 듣기'] }
  ],

  /* 대구무형유산전수교육관 2026 토요 기능 체험 (무료). 출처: research/대구_장인_체험판매_현황.md */
  past: [
    { item: 'jogakjang', date: '2026-04-25' }, { item: 'daegojang', date: '2026-06-27' },
    { item: 'changhojang', date: '2026-07-25' }, { item: 'dancheongjang', date: '2026-09-19' },
    { item: 'mopiljang', date: '2026-10-31' }
  ],
  pastSource: 'https://www.dgmh.co.kr/~work01/view?article_id=1349',

  /* 모두 시안이다. 가격·재고·판매자가 정해지기 전에는 팔지 않는다. */
  products: [
    { id: 'cardcase', item: 'jogakjang', name: '새김 SAEGIM', hook: '국가무형유산 조각장의 대나무·매화 금속 명함케이스', desc: '', images: ['goods/jogakjang_cardcase.webp', 'goods/jogakjang_cardcase_hand.webp'] },
    { id: 'window-lamp', item: 'changhojang', name: '살빛 SALBIT', hook: '대구 창호장이 손으로 짠 팔각 창살 벽 무드등', desc: '', images: ['goods/changhojang_lamp.webp', 'goods/changhojang_lamp_room.webp', 'goods/changhojang_lamp_wall.webp'] },
    { id: 'drum-speaker', item: 'daegojang', name: '둥 DOONG', hook: '큰북의 울림을 손바닥 위에', desc: '', images: ['goods/daegojang_speaker.webp', 'goods/daegojang_speaker_front.webp', 'goods/daegojang_speaker_angles.webp'] },
    { id: 'hahyang-set', item: 'hahyangju', name: '하향주 연꽃 선물세트', hook: '연꽃 향을 품은 대구의 전통 약주, 잔 두 개와 함께', desc: '', adult: true, images: ['goods/hahyangju_set.png', 'goods/hahyangju_gift_box.png'] }
  ]
};
