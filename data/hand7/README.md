# data/hand7 (손 7종목 Supabase 데이터)

> 구분: 데이터 · 기본 지침: 없음 · 진행: 초안 v4 · 최종 수정: 2026-12-11 · 최종 수정자: Minji
> 목차: [../../README.md](../../README.md)

## 요약

- 사용자 웹 '7종목 상세' 화면에 **나갈 값만** 종목별 md에 모은다. 각 md의 표는 `항목 | 저장 위치 | 상태 | 값` 모양이고, 상태 `기존` = 팀 기본 스키마에 있는 칸, `제안` = [schema.sql](schema.sql)로 더할 칸이다.
- 조사 메모·출처 비교·미확인 값은 여기 넣지 않는다. 그 근거는 [research/손_7종목_상세_조사.md](../../research/손_7종목_상세_조사.md)와 [research/손_7종목/](../../research/손_7종목/)에 있다.
- 종목 id는 승희님 브랜치 `heritage_items`의 id(dancheongjang 등)를 따른다. SQL은 승희님 스키마 위에서 실행 시험을 마쳤고, `supabase/migrations/`에 넣고 Supabase·웹에 연결하는 일은 승희님이 한다(넣는 순서 절).

## 목차

- [파일](#파일)
- [종목 md 작성 양식 (필수값)](#종목-md-작성-양식-필수값)
- [넣는 순서](#넣는-순서)
- [정할 것](#정할-것)
- [변경 기록](#변경-기록)

## 파일

| 파일 | 내용 | 진행 |
|---|---|---|
| [schema.sql](schema.sql) | `heritage_items`에 상세 화면 칸 추가 + 새 테이블 `heritage_steps`(만드는 과정) + 읽기 권한. 종목 md의 저장 위치 칸을 모은 것 | 초안 |
| [seed.sql](seed.sql) | 종목 md에서 자동 생성한 값 넣기 초안(heritage_items update + heritage_steps). 다시 만들기: `node data/tools/gen-seed.mjs`([../tools/gen-seed.mjs](../tools/gen-seed.mjs)) | 초안 |
| [단청장_공개데이터.md](단청장_공개데이터.md) | 단청장 화면 값: 종목 소개·만드는 과정 4단계·문양·장인·출처·영상 | 완료(사용자) |
| [대고장_공개데이터.md](대고장_공개데이터.md) | 대고장 화면 값: 종목 소개·만드는 과정 5단계·장인·출처·영상 | 완료(사용자) |
| [조각장](조각장_공개데이터.md) · [소목장](소목장_공개데이터.md) · [창호장](창호장_공개데이터.md) · [모필장](모필장_공개데이터.md) · [하향주](하향주_공개데이터.md) `_공개데이터.md` | 조사 원고의 '사용자 웹 공개 문구'를 단청장 견본 모양으로 옮긴 초안. 상세 제목·캡션·사진 선택은 초안 | 검토 중 |
| `사진/<종목>/` | 화면에 쓰는 사진과 후보. `_목록.tsv`에 원본 URL·설명·공공누리 | - |

- 사진은 출처 표시가 이용 조건이라 `*_credit`·`*_source_url`·`*_license`를 반드시 같이 넣는다. '내부 MVP 시연용'으로 적힌 사진은 외부 공개 전에 재사용 허락을 확인한다.

## 종목 md 작성 양식 (필수값)

새 종목은 `<종목>_공개데이터.md`로 만들고, 아래 순서·제목·표 모양을 그대로 따른다. [단청장_공개데이터.md](단청장_공개데이터.md)를 복사해 값만 바꾸면 된다. 이 모양이어야 `node data/tools/gen-seed.mjs`가 seed.sql을 만든다.

| 절 (제목 그대로) | 표 | 칸 | 필수 |
|---|---|---|---|
| 맨 위 | 종목 ID + 백틱으로 감싼 id 한 줄 | 종목 id(승희님 heritage_items id) | 필수 |
| `## 종목 소개` | 화면 항목·저장 위치·값 3열 | 카드 한 줄 `summary` · 상세 제목(필드명 협의 → `detail_title`) · 상세 소개 `description` · 대표 이미지 `image_path` | 필수 |
| | | 이미지 캡션(필드명 협의 → `image_caption`) | 선택 |
| `## 만드는 과정` | 순서·쉬운 제목 · 전통 용어·한 줄 설명·이미지 4열 (3~5단계) | `heritage_steps` 한 단계 = 한 행. 전통 용어가 없으면 쉬운 제목만 | 필수 |
| | 단계 영상 표 과정·항목·저장 위치·상태·저장할 값 5열 | `heritage_steps.video_url`·`video_label` | 선택 |
| `## 문양 살펴보기 · 이름` | 4열 표 | `motif_image_path`·`motif_image_caption` | 문양이 있는 종목만 |
| `## 이름 장인` | 4열 표 | `holder_name`·`holder_story` | 필수 |
| | | `work_example`·`work_example_image_path`·`work_example_image_caption` | 선택 |
| `## 출처` → `### 장인과 작업` | 순서·표시 이름·URL 3열 | `source_links` | 필수 |
| `## 출처` → `### 이미지와 사진` | 화면 위치·항목·저장 위치·상태·저장할 값 5열 | 쓰는 사진마다 `*_credit`(출처 이름)·`*_source_url`·`*_license`(이용 조건) | 필수 |
| `## 영상` | 4열 표 | `video_url`·`video_label` | 선택 |

표를 쓸 때 지킬 것:

- 저장 위치는 `` `heritage_items.칸` `` 또는 `` `heritage_steps.칸` ``으로 쓴다. 상태는 `기존`(팀 기본 스키마에 있음) 또는 `제안`(schema.sql로 더할 칸).
- 만드는 과정의 사진 출처 줄은 첫 칸을 `과정 3 · 타초`처럼, 여러 단계에 같은 값이면 `과정 1~3 · …`처럼 쓴다(번호로 단계를 찾음).
- 이미지·URL 값은 마크다운 링크(대괄호 안 글자 + 괄호 안 경로)로 쓴다. 사진 파일은 `사진/<종목>/` 안에 둔다.
- 이수자·가족 이름과 얼굴 사진은 공개 동의 전에 넣지 않는다. '내부 MVP 시연용' 사진은 이용 조건 칸에 그렇게 적는다.
- 칸 이름을 바꾸거나 새 칸을 만들면 schema.sql도 같이 고친다(만드는 과정 칸을 바꾸면 gen-seed.mjs도).


## 넣는 순서

Supabase에 올리고 웹에 연결하는 일은 승희님이 한다. 이 폴더에서 넘기는 것은 [schema.sql](schema.sql)(칸·테이블)과 [seed.sql](seed.sql)(값)이다.

1. [schema.sql](schema.sql)을 `supabase/migrations/`에 새 파일로 넣는다(예: `npx supabase migration new hand7_detail` 뒤 내용 붙여넣기). `heritage_items`에 칸을 더하고 `heritage_steps` 테이블과 읽기 권한을 만든다.
2. 7종목 행은 seed가 직접 넣는다(없으면 새로 넣고, 있으면 덮어씀). 기본 칸(이름·국가/대구·지정 번호·지정 연도·구·순서)은 [../tools/gen-seed.mjs](../tools/gen-seed.mjs)의 `BASE`에 있고, 값은 [research/손_7종목_상세_조사.md](../../research/손_7종목_상세_조사.md) 1장 종목 표를 따른다. 조각장·소목장은 소재가 '대구'로만 확인돼 구(district)를 비웠다.
3. [seed.sql](seed.sql)을 실행한다(대시보드 SQL Editor 등). 여러 번 실행해도 같은 결과다(과정 행은 덮어씀).
4. 사진: seed의 `image_path`는 지금 저장소 경로(`data/hand7/사진/…`)다. Storage나 웹 `images/`로 옮기면 경로를 바꾼다.

**실행 시험 (2026-12-11):** 메모리 안 Postgres(PGlite)에서 승희님 브랜치 `supabase/baseline` 2개 + `migrations` 5개를 먼저 돌리고, 빈 `heritage_items`에 schema.sql → seed.sql 순서로 실행했다. 오류 없이 7종목 행과 `heritage_steps` 33행이 들어갔고, seed를 두 번 실행해도 같은 결과였다. 실제 Supabase 프로젝트에는 아직 넣지 않았다.

## 정할 것

- '필드명 협의'로 적힌 상세 제목·이미지 캡션 칸 이름(schema.sql에는 `detail_title`·`image_caption`으로 제안).
- 새 칸·테이블을 이 구조로 받을지(승희님). 7종목 행을 어디서 넣는지(승희님 저장소에 넣는 SQL이 없음).
- 사진을 Supabase Storage에 올릴지 웹 `images/`에 둘지 → 정해지면 `image_path`를 그 경로로.

## 변경 기록

| 버전 | 날짜 | 작성자 | 내용 |
|---|---|---|---|
| v1 | 2026-12-11 | Minji | CSV 4개와 테이블 초안 SQL 작성 |
| v2 | 2026-12-11 | Minji | research/손_7종목/사진/을 이 폴더 사진/으로 옮기고 file_path를 이 폴더 기준으로 |
| v3 | 2026-12-11 | Minji | data/ 폴더 통일안: 종목별 공개 데이터 md(`<종목>_공개데이터.md`, 단청장·대고장)와 그 저장 위치를 모은 schema.sql로 바꿈. CSV 4개는 앞서 삭제됨(418ead5) |
| v4 | 2026-12-11 | Minji | 종목 md 작성 양식(필수값) 추가: 단청장·대고장 md 모양 기준 절 제목·표 모양·필수/선택 칸 |
