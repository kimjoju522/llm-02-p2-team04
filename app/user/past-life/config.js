/* 공명 전생테스트 · 연결 설정
   배포하는 곳에 맞게 이 파일만 고치면 됩니다. 자세한 설명은 README.md 를 보세요.
*/
window.QUIZ_CONFIG = {
  // 1) 버튼이 이어지는 사용자 웹 주소
  //    - 따로 배포할 때(외부): 사용자 웹 전체 주소 'https://gongmyeong-user.vercel.app/'
  //    - 사용자 웹 안(app/user/past-life/)에 넣을 때: '../'
  userWeb: '../',   // 사용자 웹 안(app/user/past-life/)에 넣었으므로 (2026-12-12 김승희)

  // 사용자 웹의 화면 주소 (app/user/app.js 의 #/ 주소와 같음)
  links: {
    classFor: (id) => `#/items/${id}`,        // 대구에서 직접 이어 보기 → 종목 화면(클래스가 같이 보임)
    goods: (productId) => `#/goods/${productId}`, // 굿즈 구경하러 가기 → 굿즈샵 상품 상세
    item: (id) => `#/items/${id}`             // 하향주 이야기 보기
  },

  // 2) 통계 기록 (Supabase). 이름·연락처는 남기지 않습니다.
  //    - fromUserWebApi: true 이면 같은 서버의 /api/config 에서 주소와 공개 키를 받아 옵니다 (사용자 웹 안에 넣었을 때).
  //    - 따로 배포할 때는 url 과 publishable(anon) 키를 적습니다. service_role/secret 키는 절대 적지 마세요.
  //    - 둘 다 없으면 기록 없이 화면만 돌아갑니다.
  supabase: {
    fromUserWebApi: true,
    url: '',
    key: ''
  },

  // 3) 로고 (img/logo.png). 비우면 '공명' 글자로 대신합니다.
  logo: 'img/logo.png'
};
