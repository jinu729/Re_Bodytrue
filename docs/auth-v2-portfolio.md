# 포트폴리오 사례 — BodyTrue 2.0

## 개요
2024년 팀 프로젝트인 트레이너 1:1 매칭·예약 서비스를 기반으로 인증 기능을 개인 개선했다. Vue/Express/MySQL 기술 구조를 유지하면서 AI 협업을 활용한 코드 분석, 구현, 테스트 자동화 및 문서화를 수행했다.

| 문제 | 개선 | 검증 |
| --- | --- | --- |
| 회원 유형별 중복 화면 및 API 오류 | 공통 폼, 역할별 API | 역할 매핑 테스트 |
| 평문 비밀번호와 민감 응답 | bcrypt 해싱, 응답 필드 제한 | 실제 DB 해시 검증 |
| 동시 가입 경쟁 조건 | UNIQUE INDEX 및 409 처리 | 요청 4건 중 1건 성공 |
| 고정 폭 인증 화면 | 반응형 레이아웃 | 36개 렌더링 조합 |
| 검증 재현성 부족 | GitHub Actions, Node test, Playwright | 16/16 테스트 통과 |

## 이력서용 문구 (본인 검토 후 사용)
- Vue.js·Express 기반 운동 예약 서비스의 인증 UI 공통화 및 역할별 API 개선.
- bcrypt 기반 비밀번호 검증, MySQL UNIQUE INDEX 및 중복 가입 오류 처리 적용.
- GitHub Actions 기반 단위·통합·Playwright 테스트 16개 통과, 인증 화면 36개 반응형 조합 검증.
- AI 협업을 활용한 코드 분석, 리팩토링 및 QA 자동화.

## 면접 설명
원래 팀 프로젝트와 개인 개선 범위를 구분하고 AI의 구현·테스트 기여를 명시한다. 본인이 이해한 역할 분기, 경쟁 조건, 검증 방식과 CI 호환성 문제 해결을 중심으로 설명한다. 전체 서비스 보안 완성이나 직접 수행하지 않은 수동 검증을 주장하지 않는다.

[CI 검증](https://github.com/jinu729/Re_Bodytrue/actions/runs/47800387702) · [최종 QA](auth-v2-qa-final.md) · [개발 브랜치](https://github.com/jinu729/Re_Bodytrue/tree/refactor/auth-v2)
