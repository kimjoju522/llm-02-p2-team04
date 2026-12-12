# Supabase (공명)

- 조직: `ai agent - 공명` (Free)
- 프로젝트: `ai agent - 공명` · ref `taevlbxbydblvlosvpnd` · 서울(ap-northeast-2)
- URL: https://taevlbxbydblvlosvpnd.supabase.co

## DB 스키마를 바꾸는 방법

1. `supabase/migrations/` 에 SQL 파일을 추가합니다.
   ```bash
   npx supabase migration new create_some_table
   ```
2. 만든 SQL 파일에 테이블/정책을 작성합니다. 새 테이블에는 RLS 정책을 꼭 같이 만드세요.
3. PR 을 올리고 `main` 에 머지하면, GitHub 연동이 마이그레이션을 프로덕션 DB 에 자동 적용합니다.

대시보드에서 직접 테이블을 만들면 git 기록에 남지 않으니, 스키마 변경은 마이그레이션 파일로 하는 것을 원칙으로 합니다.

## 키 관리

`.env.example` 을 `.env` 로 복사해서 값을 채우세요. Publishable key 는 웹에서 써도 되지만, Secret key 와 DB 비밀번호는 절대 커밋하지 마세요.

## 처음 값(seed) 넣기 — 손 7종목·클래스·굿즈·에이전트 참고 자료

표 모양은 `supabase/migrations/20261212100000~100300` 마이그레이션이 만든다 (원본: Minji 브랜치 `data/*/schema.sql`).
값은 마이그레이션이 적용된 뒤 대시보드 `SQL Editor`에서 아래 순서로 한 번씩 실행한다. 같은 id는 덮어쓰므로 다시 실행해도 된다.

1. `data/hand7/seed.sql` — 7종목 행과 만드는 과정 (클래스가 종목을 가리키므로 먼저)
2. `data/classes/seed.sql` — 지난 체험 회차(closed)와 예시(draft). 사용자 웹에는 매니저 웹이 게시한 `gm-` 클래스만 보인다
3. `data/goods/seed.sql` — 굿즈 2종 상세
4. `data/reference/seed.sql` — 가격·운영 참고값과 참고 사례 (직원만 읽기)

값을 고칠 때는 `data/` 의 md를 고친 뒤 `node data/tools/gen-seed.mjs`로 seed를 다시 만든다. seed 안 이미지 경로는 아직 저장소 경로라, 화면에 쓰려면 Storage에 올린 뒤 경로를 바꾼다.
