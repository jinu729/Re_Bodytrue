# BodyTrue 2.0 | 인증 리팩토링

트레이너와 회원을 연결하는 1:1 운동 프로그램 매칭·예약 웹 서비스의 개인 개선 프로젝트입니다.

**상태: 지정된 인증 리팩토링 및 QA 완료 / 운영 병합 보류**

- 기반: 2024년 팀 프로젝트 BodyTrue ([팀 원본](https://github.com/eunmi12/BodyTrue))
- 개인 개선: 회원·트레이너 인증 UI, API, 비밀번호 보안, AI 협업 기반 자동 QA
- 작업 브랜치: [refactor/auth-v2](https://github.com/jinu729/Re_Bodytrue/tree/refactor/auth-v2)
- 검증 근거: [GitHub Actions 성공 실행](https://github.com/jinu729/Re_Bodytrue/actions/runs/47800387702) (2026-12-07 KST)

## 기술 스택

Vue 3 · Vue Router · Vuex · JavaScript · Node.js · Express · MySQL 8.4 · mysql2 · bcrypt · Node test runner · Playwright · GitHub Actions

## 개선 전후

| 영역 | 기존 | 개선 |
| --- | --- | --- |
| 인증 화면 | 역할별 중복 구현 | 공통 로그인·가입 컴포넌트 |
| 트레이너 로그인 | 일반 회원 API 호출 | /auth/login_tr 연결 |
| 비밀번호 | 평문 저장·비교 | bcrypt 해싱 및 비교, 민감 응답 제거 |
| 입력 검증 | 프런트 중심 | 프런트·서버 검증 및 필드 오류 |
| 중복 가입 | 사전 확인 중심 | 역할별 UNIQUE INDEX + 409 처리 |
| 화면 | 1280px 최소 폭 | 인증 전용 반응형 레이아웃 |
| QA | 수동 확인 중심 | 단위·실제 MySQL·Chromium CI |

## 구조

```mermaid
flowchart LR
  A[회원 유형 선택] --> B[공통 Vue 인증 폼]
  B --> C[검증 및 역할별 API]
  C --> D[Express 인증 라우터]
  D --> E[bcrypt]
  D --> F[MySQL / UNIQUE INDEX]
  D --> G[안전한 응답]
  G --> H[Vuex UI 상태]
```

Vuex 상태는 UI 편의를 위한 것이며 서버 인증 토큰 또는 권한 증명이 아닙니다.

## 실제 QA 결과

| 테스트 | 통과 |
| --- | ---: |
| 프런트 단위 | 5/5 |
| 백엔드 인증 | 3/3 |
| 실제 MySQL 통합 | 1/1 |
| Playwright Chromium | 7/7 |
| 합계 | 16/16 |

- 반응형: 인증 경로 6개 × 화면 너비 6종 = 36개 조합, 제목 표시 및 가로 넘침 검사 통과
- 동시 가입 4건: 성공 1건, HTTP 409 3건, DB 행 1개 및 해시 검증
- Vue 프로덕션 빌드 성공, 자산·엔트리포인트 크기 경고 2종 유지
- 검증 대상 커밋: [383b035](https://github.com/jinu729/Re_Bodytrue/commit/383b0351f3edc8fbd8171e44f9021f419a7bf85b)

## 로컬 실행 (테스트 환경)

Node.js 22 기준. 실제 서비스 데이터가 아닌 별도 로컬 DB를 사용하세요.

1. 저장소를 복제하고 refactor/auth-v2 브랜치로 이동합니다.
2. 테스트 DB에 필요한 테이블을 구성하고, [비밀번호 컬럼 확장](SQL/auth-v2-password-columns.sql), [이메일 유일성](SQL/auth-v2-unique-emails.sql)을 순서대로 검토·적용합니다. 기존 데이터가 있다면 백업 및 중복 확인이 먼저입니다. 전체 서비스에는 추가 테이블이 필요합니다.
3. bodytrue_back/.env.example을 .env로 복사하고 DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD를 설정합니다. 실제 값은 커밋하지 않습니다.

백엔드 (별도 터미널):
```sh
cd bodytrue_back
npm ci
npm test
npm start
```
프런트엔드:
```sh
cd bodytrue_front
npm ci --legacy-peer-deps
npm test
npm run build
npm run serve
```
기본 주소: http://localhost:8081/login_main (API: http://localhost:3000/auth). 통합 CI는 인증 전용 서버와 빈 테스트 DB를 사용합니다. [CI 설정](.github/workflows/auth-v2-qa.yml) 참고.

## 개발 기록

- [현행 분석](docs/auth-v2-audit.md)
- [백엔드 보안](docs/auth-v2-phase2.md)
- [컴포넌트 공통화](docs/auth-v2-phase3.md)
- [UI/UX](docs/auth-v2-phase4.md)
- [검증 및 오류 처리](docs/auth-v2-phase5.md)
- [QA 수정](docs/auth-v2-phase6.md)
- [최종 CI 검증 보고서](docs/auth-v2-qa-final.md)
- [포트폴리오 사례](docs/auth-v2-portfolio.md)
- [병합 검토](docs/auth-v2-merge-review.md)

## 제한 및 보안 주의

인증 테스트 성공은 전체 서비스 운영 준비 완료를 의미하지 않습니다. 서버 세션·인가, 기존 평문 계정의 안전한 전환, 소셜 로그인 및 계정 복구, 회원정보 수정, 전체 서비스 회귀 테스트가 남아 있습니다. 이전에 노출된 자격증명은 제공자에서 폐기·교체해야 하며 과거 Git 이력은 수정하지 않았습니다. 현재 브랜치는 운영 배포 또는 master 병합 대상이 아닙니다.
