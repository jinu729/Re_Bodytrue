# BodyTrue 2.0 — 최종 QA 보고서

- 검증일: 2026-12-07 (KST)
- 대상 커밋: 383b0351f3edc8fbd8171e44f9021f419a7bf85b
- [실제 GitHub Actions 실행](https://github.com/jinu729/Re_Bodytrue/actions/runs/47800387702): frontend, backend, integration 모두 성공

| 테스트 | 통과 |
| --- | ---: |
| 프론트엔드 단위 테스트 | 5/5 |
| 백엔드 인증 테스트 (mock DB 포함) | 3/3 |
| MySQL 8.4 통합 테스트 | 1/1 |
| Playwright Chromium 테스트 | 7/7 |
| 합계 | 16/16 |

## 검증 범위
- 실제 MySQL 테스트 DB의 비밀번호 컬럼 확장 및 이메일 UNIQUE 인덱스 적용.
- 일반 회원 및 트레이너 가입, 역할별 이메일 중복 조회, bcrypt 해시 저장·비교, 정상/실패 로그인, 승인 전후 트레이너 및 정지 회원 로그인 제한, 잘못된 우편번호, 소셜 API 503, 로그인 응답의 해시 제외.
- 같은 이메일 동시 가입 4건: HTTP 200 한 건, 409 세 건, DB 행 한 개.
- 6개 인증 경로 × 6개 너비(320, 375, 520, 768, 1024, 1440px)에서 제목 렌더링과 가로 넘침 검사 통과. 36개 조합은 7개 브라우저 테스트 내부 검증이며 별도 테스트 수로 합산하지 않는다.
- 브라우저 실제 일반 회원가입, 중복 확인, 오류 포커스, 비밀번호 표시 및 조건, 실패/성공 로그인 확인.

## 문제 해결
[첫 통합 CI](https://github.com/jinu729/Re_Bodytrue/actions/runs/47794929854)에서 Playwright 1.51.1의 Ubuntu 26.04 미지원으로 Chromium 설치 실패. 통합 runner를 Ubuntu 24.04로 고정한 후 재실행 성공.

## 남은 사항
빌드 성공, asset size limit 및 entrypoint size limit 경고 2종. CI는 인증 전용 서버, 빈 테스트 DB와 가상 계정만 사용한다. 외부 주소 SDK는 차단했으며 관리자 UI, 소셜 로그인 복구, 서버 세션/인가, 전체 서비스 회귀, 다중 브라우저 및 접근성 감사는 검증 범위 밖이다. 운영 배포 및 병합은 하지 않는다.

이 결과는 위 커밋에 대한 실행 증거다. 후속 문서 커밋의 테스트 결과와 구분한다.

테스트 소스: [MySQL](../bodytrue_back/qa/mysql-integration.cjs) · [Playwright](../bodytrue_front/qa/auth.spec.cjs) · [워크플로](../.github/workflows/auth-v2-qa.yml)
