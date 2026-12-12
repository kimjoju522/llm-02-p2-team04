/* 공명 전생테스트 · 문항과 결과 데이터 (예비 값)
   ※ 사용자 웹에서는 Supabase quiz_types · quiz_questions 표를 먼저 읽는다. 이 파일은 DB를 못 읽을 때만 쓰인다.
     글을 고칠 때는 DB 표를 고치고, 이 파일도 같이 맞춰 두면 좋다. (2026-12-12 김승희)
   글을 고칠 때는 이 파일만 고치면 됩니다. (화면 코드는 index.html)
   - 결과 id는 Supabase heritage_items.id 와 같습니다 (quiz_logs.result_type 에 그대로 저장됨).
   - 문항 보기 형식: [보기 글, 주 점수 종목(+2), 보조 점수 종목(+1)]
   - 문항이나 점수를 바꾸면 `node tools/check-balance.js` 로 7개 결과가 고르게 나오는지 확인하세요.
*/
window.QUIZ = {
  // 결과 7개. 순서는 동점일 때 앞쪽이 우선입니다.
  types: {
    jogakjang: {
      craft: '조각장', level: '국가무형유산',
      mod: '1mm도 그냥 못 넘기는 금손',
      img: 'img/jogakjang.jpg',
      desc: '남들은 지나치는 작은 차이가 당신 눈엔 보여요. 전생의 당신은 금·은·동 그릇 표면에 정으로 무늬를 새기던 사람이었어요. 그 집요함, 어디 가지 않았네요.',
      luckyColor: '은색', luckyItem: '작은 은반지',
      story: '정 끝을 은빛 표면에 대고, 망치로 톡, 톡.\n한 번에 한 줄씩, 꽃잎 하나가 천천히 피어나요.\n오랜 세월 그렇게 두드려 온 손이\n오늘도 작업대 앞에 앉아 있어요.',
      hook: '당신이 새기던 무늬,\n지금은 누가 이어 새기고 있을까요?',
      holders: 1,
      goods: { productId: 'cardcase', name: '새김 SAEGIM', what: '대구 조각장의 대나무·매화를 새긴 명함케이스', img: 'goods/jogakjang_cardcase.webp', price: 120000, sample: true, story: '전생에 새기던 꽃을, 이번 생엔 내 명함 위에.' }
    },
    somokjang: {
      craft: '소목장', level: '국가무형유산',
      mod: '맡기면 끝까지 하는 믿을맨',
      img: 'img/somokjang.jpg',
      desc: '일단 순서부터 세우고, 오래가는 걸 고르는 당신. 전생의 당신은 장롱·문갑·반닫이 같은 나무 가구를 짜 맞추던 사람이었어요. 주변에서 “쟤한테 맡기면 돼”라는 말, 괜히 듣는 게 아니에요.',
      luckyColor: '나뭇결 갈색', luckyItem: '원목 트레이',
      story: '대패가 지나갈 때마다 나뭇결이 돌돌 말려 나와요.\n못 하나 없이, 홈과 촉을 맞춰 끼우면 딱.\n그렇게 짠 가구는 한 집에서 몇 대를 함께 살아요.\n오늘도 그 손은 나무를 맞추고 있어요.',
      hook: '못 하나 없이 짜던 그 손기술,\n아직 대구에 남아 있다는 걸 알았나요?',
      holders: 1,
      goods: { productId: 'soban-tray', name: '짜임 JJAIM', what: '대구 소목장의 짜맞춤을 담은 미니 소반', img: 'goods/somokjang_soban.webp', price: null, sample: true, story: '못 하나 없이 짜 맞추던 손기술을, 이번 생엔 내 반지 자리로.' }
    },
    changhojang: {
      craft: '창호장', level: '대구시 무형유산',
      mod: '공간을 편안하게 만드는 무드 장인',
      img: 'img/changhojang.jpg',
      desc: '당신 곁에 있으면 이상하게 마음이 편해져요. 전생의 당신은 한옥의 문과 창을 만들던 사람이었어요. 창살을 어떻게 짜느냐에 따라 방에 드는 빛이 달라졌죠.',
      luckyColor: '아침 햇살색', luckyItem: '은은한 무드등',
      story: '가는 나무살을 하나하나 짜 맞춰요.\n해가 들면 창살 무늬가 방바닥에 그림자로 내려앉죠.\n빛이 어디로 들어올지까지 생각하며 만드는 일이에요.\n오늘도 그 손은 빛의 길을 내고 있어요.',
      hook: '당신이 내던 빛의 길,\n이제 아는 사람이 몇이나 남았을까요?',
      holders: 1,
      goods: { productId: 'window-lamp', name: '살빛 SALBIT', what: '대구 창호장의 팔각 창살을 담은 무드등', img: 'goods/changhojang_lamp.webp', price: 79000, sample: true, story: '전생에 내던 빛의 길을, 이번 생엔 내 방 안에.' }
    },
    dancheongjang: {
      craft: '단청장', level: '대구시 무형유산',
      mod: '회색 하루에도 색을 칠하는 사람',
      img: 'img/dancheongjang.jpg',
      desc: '과감한 색 조합도 당신 손에선 어울려요. 전생의 당신은 나무로 지은 건물에 여러 색으로 무늬를 그려 넣어, 꾸미고 지키던 사람이었어요.',
      luckyColor: '초록과 주홍', luckyItem: '물감 팔레트',
      story: '높은 처마 아래, 고개를 젖히고 붓을 들어요.\n정해진 무늬를 따라 색을 한 겹씩 올리면\n나무는 비바람을 견디고, 건물은 다시 숨을 쉬어요.\n오늘도 그 손은 색을 입히고 있어요.',
      hook: '당신이 입히던 색,\n다음엔 누가 입히게 될까요?',
      holders: 1,
      goods: { productId: 'lotus-bookmark', name: '연 YEON', what: '대구 단청장의 연꽃 무늬를 입힌 책갈피', img: 'goods/dancheongjang_bookmark.webp', price: null, sample: true, story: '전생에 입히던 색을, 이번 생엔 읽던 책 사이에.' }
    },
    daegojang: {
      craft: '대고장', level: '대구시 무형유산',
      mod: '등장하면 박자가 바뀌는 분위기 메이커',
      img: 'img/daegojang.jpg',
      desc: '당신이 오면 조용하던 자리도 들썩여요. 전생의 당신은 나무 통에 가죽을 메워 큰 북을 만들던 사람이었어요. 사람을 모으는 그 울림, 지금도 그대로예요.',
      luckyColor: '다홍색', luckyItem: '공연 티켓',
      story: '커다란 나무 통에 가죽을 씌우고, 당기고 또 당겨요.\n북채를 들어 한 번 울려 보면, 둥—\n소리가 맞을 때까지 몇 번이고 다시 고쳐요.\n오늘도 그 손은 소리를 다듬고 있어요.',
      hook: '당신이 울리던 북소리,\n다음 세대도 들을 수 있을까요?',
      holders: 1,
      goods: null
    },
    mopiljang: {
      craft: '모필장', level: '대구시 무형유산',
      mod: '조용히, 그러나 완벽하게 준비하는 사람',
      img: 'img/mopiljang.jpg',
      desc: '드러나진 않아도 일이 굴러가는 건 다 당신 준비 덕분이에요. 전생의 당신은 짐승 털을 한 올 한 올 골라 묶어 붓을 만들던 사람이었어요.',
      luckyColor: '먹색', luckyItem: '좋은 만년필',
      story: '짐승 털을 한 올 한 올 고르고, 빗질하고, 또 골라요.\n길이를 맞추고 단단히 묶어야 비로소 붓 한 자루.\n글씨 쓰는 사람은 몰라도, 붓은 그 정성을 기억해요.\n오늘도 그 손은 붓을 매고 있어요.',
      hook: '당신이 매던 붓,\n지금은 누가 매고 있는지 알고 있나요?',
      holders: 1,
      goods: { productId: 'brush-keyring', name: '한 올 HANOL', what: '대구 모필장의 붓을 작게 줄인 키링', img: 'goods/mopiljang_keyring.webp', price: null, sample: true, story: '전생에 매던 붓을, 이번 생엔 가방에 달고 다녀요.' }
    },
    hahyangju: {
      craft: '하향주', level: '대구시 무형유산',
      mod: '기다림 끝에 최고를 내놓는 호스트',
      img: 'img/hahyangju.jpg',
      desc: '좋은 건 꼭 나눠야 직성이 풀리는 당신. 전생의 당신은 대구 달성에서 찹쌀로 약주, 하향주를 빚던 사람이었어요. 서두르지 않는 그 다정함이 사람을 모아요.',
      luckyColor: '연분홍', luckyItem: '찹쌀떡',
      story: '찹쌀을 씻어 찌고, 누룩과 섞어 항아리에 담아요.\n그다음은 기다림. 서두르면 제맛이 나지 않으니까요.\n그렇게 빚어 온 술의 이름이\n지금도 대구의 무형유산으로 남아 있어요.',
      hook: '당신이 빚던 술의 향,\n기억하는 사람이 남아 있을까요?',
      holders: 1,
      holderLabel: '지금 대구에서 하향주 빚는 법을 지닌 보유자',
      introOnly: true,   // 버튼 1을 '하향주 이야기 보기'로
      goods: { productId: 'hahyang-set', name: '하향주 연꽃 선물세트', what: '대구광역시 무형유산 하향주와 연꽃 잔 두 개', img: 'goods/hahyangju_set.png', price: null, sample: true, story: '전생에 빚던 술의 향을, 이번 생엔 좋은 사람과 나눠요.' }
    }
  },

  /* 굿즈 카드 (goods)
     - 화면은 Supabase products 표(사용자 웹 굿즈샵과 같은 표)에서 종목별 게시 상품을 읽어 이름·설명·사진·가격 표시를 그대로 씁니다.
       그래서 굿즈샵에서 상품이나 사진을 바꾸면 여기도 자동으로 바뀝니다.
     - 위 goods 값은 DB를 못 읽을 때만 쓰는 예비 값입니다 (굿즈샵 2026-12-12 기준). story(한 줄 이야기)는 항상 여기 값을 씁니다.
     - img 는 사용자 웹 기준 경로라 사진도 사용자 웹에서 불러옵니다.
     - goods: null 이면 굿즈 카드를 숨깁니다 (대고장: 굿즈샵에 게시된 상품 없음). */

  // 보유자 수 출처 (화면 숫자 아래 작게 표시)
  holdersSource: '국가유산청 자료 기준 · 공명 조사 2026.12',

  // 문항 6개. mid = 문항 위에 뜨는 중간 멘트
  // 아래 배점은 15,625가지 응답 조합에서 7개 결과가 각 13.5~15.5%로 나오게 맞춘 값입니다.
  questions: [
    { q: '딱 한 가지 능력을 키울 수 있다면?', o: [
      ['뭐든 뚝딱 만드는 금손', 'jogakjang', 'somokjang'],
      ['한눈에 반하게 하는 색감', 'dancheongjang', 'somokjang'],
      ['어디서든 분위기 띄우는 흥', 'daegojang', 'dancheongjang'],
      ['맛을 기막히게 아는 입맛', 'hahyangju', 'mopiljang'],
      ['마음을 울리는 글솜씨', 'mopiljang', 'hahyangju']] },
    { q: '친구들 사이에서 내 역할은?', o: [
      ['약속 잡고 판 까는 사람', 'daegojang', 'mopiljang'],
      ['맛집 내비게이션', 'hahyangju', 'dancheongjang'],
      ['사진·분위기 담당', 'changhojang', 'dancheongjang'],
      ['일정·정산 담당', 'somokjang', 'changhojang'],
      ['단톡방 공지·기록 담당', 'mopiljang', 'somokjang']] },
    { q: '요즘 제일 자주 보는 영상은?', mid: '슬슬 전생이 보이기 시작해요…', o: [
      ['손으로 뭔가 만드는 ASMR', 'jogakjang', 'dancheongjang'],
      ['랜선 집들이·방 꾸미기', 'changhojang', 'jogakjang'],
      ['먹방·술 리뷰', 'hahyangju', 'changhojang'],
      ['공연 직캠', 'daegojang', 'changhojang'],
      ['전시·그림 그리기', 'dancheongjang', 'mopiljang']] },
    { q: '들으면 제일 기분 좋은 칭찬은?', o: [
      ['“너 진짜 금손이다”', 'jogakjang', 'somokjang'],
      ['“역시 믿고 맡긴다”', 'somokjang', 'jogakjang'],
      ['“너 감각 진짜 좋다”', 'dancheongjang', 'jogakjang'],
      ['“너랑 있으면 편해”', 'changhojang', 'mopiljang'],
      ['“너 글 진짜 잘 쓴다”', 'mopiljang', 'dancheongjang']] },
    { q: '생일에 받고 싶은 선물은?', mid: '거의 다 보여요!', o: [
      ['좋은 만년필과 다이어리', 'mopiljang', 'hahyangju'],
      ['은은한 무드등', 'changhojang', 'mopiljang'],
      ['오래 쓸 원목 수납함', 'somokjang', 'jogakjang'],
      ['친구들의 깜짝 파티', 'daegojang', 'mopiljang'],
      ['분위기 좋은 술 한 병', 'hahyangju', 'somokjang']] },
    { q: '제일 같이 있기 싫은 사람은?', mid: '마지막 질문이에요!', o: [
      ['뭐든 대충대충 하는 사람', 'jogakjang', 'hahyangju'],
      ['약속 시간 안 지키는 사람', 'somokjang', 'changhojang'],
      ['리액션이 하나도 없는 사람', 'daegojang', 'changhojang'],
      ['뭐 먹냐니까 “아무거나” 하는 사람', 'hahyangju', 'jogakjang'],
      ['취향 없이 다 똑같이 꾸미는 사람', 'dancheongjang', 'daegojang']] }
  ]
};

/* 점수 계산 (화면과 tools/check-balance.js 가 같이 씀)
   주 점수 +2, 보조 점수 +1. 동점이면 주 점수를 받은 횟수, 그래도 같으면 types 순서. */
window.QUIZ.score = function (answers) {
  const Q = window.QUIZ, ids = Object.keys(Q.types), s = {}, top = {};
  ids.forEach((k) => { s[k] = 0; top[k] = 0; });
  answers.forEach((j, n) => { const o = Q.questions[n].o[j]; s[o[1]] += 2; top[o[1]]++; s[o[2]] += 1; });
  return ids.slice().sort((a, b) => s[b] - s[a] || top[b] - top[a])[0];
};
