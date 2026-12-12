# 운영 매니저 웹 쉬운 말 + 다음 할 일 안내 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 다른 일과 겸하는 운영 매니저가 홈만 보고 "지금 할 일 / 기다리는 일"을 알게 하고, 화면 말을 쉬운 말로 바꾼다.

**Architecture:** 단일 파일 SPA `app/manager/index.html`만 고친다. 홍보물 상태(draft·mgr·elder·pub)는 그대로 두고, 상태에서 "다음 할 일"을 계산하는 순수 함수 `nextOf(b)`를 더해 홈·확인·게시 목록·상세가 같이 쓴다. 공명인에게 물은 날은 홍보물 값 `b.askedAt`(YYYY-MM-DD)에 둔다(팀 저장으로 함께 보임).

**Tech Stack:** 바닐라 JS(IIFE), localStorage + Supabase `manager_items`. 시험은 node로 순수 함수 추출 시험 + 5297 포트 브라우저 확인.

**Spec:** `docs/superpowers/specs/2026-12-11-manager-easy-words-next-step-design.md`

## Global Constraints
- 화면에 보이는 글만 바꾼다. 코드 주석·README 개발 설명·AI 프롬프트 안 글은 그대로.
- 흐름(초안 → 매니저 확인 → 공명인 확인 → 게시)과 버튼이 하는 동작은 그대로.
- 5173 브라우저 저장소는 건드리지 않는다. 시험은 5297.
- 커밋은 kimseunghee 에만, 한 커밋에 한 가지, `영어종류(한글): 한 일`.

## Review Focus
- 예전 문구로 저장된 할 일(다른 컴퓨터·Supabase에 있는 것)도 새 문구로 보여야 한다 → 불러올 때 고치는 `fixOldTasks()` 시험.
- `elderok`가 할 일을 "공명인 확인 받기"로 시작하는 글로 찾고 있었다 → 문구를 바꾸면 완료 처리가 안 된다. `bid`로 찾게 바꾸고 시험.
- askedAt 이 없는 예전 홍보물 → "내 차례 · 공명인 확인 받기"로 보여야 한다.
- 공명인 답을 기다린 날 수: 같은 날 0일째가 아니라 "오늘 여쭘"으로.
- 홈 목록이 0개일 때 빈 칸 문구.

---

### Task 1: 다음 할 일 계산과 할 일 문구 (순수 함수)
**Files:** Modify `app/manager/index.html` (STAGES 근처 ~308줄, 할 일 자동 생성 ~1315줄, elderok ~1829줄, load ~507줄)
**Interfaces — Produces:**
- `nextOf(b) -> {who:'me'|'wait'|'done', step:string, t:string, btn:string}`
  - draft → me, '미리 보고 고치기'; mgr+quiz → me, '게시하기'; mgr+askedAt → wait, '공명인 답 기다리는 중'; mgr → me, '공명인 확인 받기'; elder → me, '게시하기'; pub → done, '게시됨'
- `waitDays(b) -> number` (오늘 − askedAt, 일)
- `taskTextFor(kind, b) -> string` 자동 할 일 문구
- `fixOldTasks(S) -> number` 예전 예시·자동 문구를 새 문구로 (고친 개수)
- [ ] 시험(node, 추출): nextOf 6경우, waitDays 0/3, taskTextFor 클래스·MBTI, fixOldTasks가 '조각장 선생님께 요약 읽어 드리기'·'공명인 확인 받기 — X'·'단청 파우치 시안 사진 확인'을 바꾸고 두 번째엔 0.
- [ ] 구현 → 시험 통과 → elderok·copysms(askedAt 기록) 연결 → 커밋.

### Task 2: 화면에 붙이기 (홈 한 목록·기다리는 중, 목록·상세 단계 표시, 할 일 [열기])
**Files:** `vHome`(~970–1010), `vReview` 목록(~1384), `vDetail` 상태 글(~1394), 할 일 줄 3곳(~994, ~1031, ~1167)
- 홈 "지금 해야 할 일": 밀린 할 일 → 새 신청·주문·문의 → 오늘 할 일 → 홍보(내 차례). 6개 + "더 보기"(할 일 화면). 아래 "기다리는 중": wait 홍보물 + 3일 넘으면 '다시 여쭤보기'(elderm).
- 진행 중인 홍보 카드: "n/4 단계 · 초안" → nextOf 문구 + 내 차례/기다리는 중 칩.
- [ ] 5297에서 홈·확인·게시·할 일 화면 확인 → 커밋.

### Task 3: 쉬운 낱말·화면 한 줄 안내
**Files:** NAV(~310), ph 머리 작은 글씨(여러 곳), 맨 위 비용 표시(~535), 다시 쓰기 버튼, 캐러셀·임시값·요약 화면 글, AG 이름(화면에 보이는 곳)
- [ ] 바꾼 뒤 화면 글에 '에이전트', '캐러셀', '임시값', '상위', '경량', '요약'이 남지 않는지 5297 화면 글로 확인 → 커밋.

### Task 4: README v23, 배포·Vercel 확인
- [ ] README 변경 기록 → 커밋·push → Vercel 화면 확인.
