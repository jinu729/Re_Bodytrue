# BodyTrue 2.0 — 인증 리팩토링 1단계: 현행 분석

- 기준: master `a19111c1a2d840039a3b5a2f3faa278d4d1c229d`
- 작업 브랜치: `refactor/auth-v2`
- 상태: 정적 코드 분석 완료, 실행 및 DB 통합 테스트 미실시
- 범위: 개인 리뉴얼 저장소의 인증 화면, 라우터, Vuex, 인증 API. 팀 원본 및 기존 이력 유지.

## 1. 현행 흐름

| 화면 | 연결 API | 비고 |
| --- | --- | --- |
| [Login.vue](../bodytrue_front/src/views/Login.vue) | POST /auth/login_user 또는 /auth/login_tr | 기존 사용자 유형별 분기 |
| [Login_user.vue](../bodytrue_front/src/views/Login_user.vue) | POST /auth/login_user | 이메일 형태로 유형을 추정 |
| [Login_trainer.vue](../bodytrue_front/src/views/Login_trainer.vue) | POST /auth/login_user | 일반 회원 화면과 동일 코드; 트레이너 API 미연결 |
| [Join_user.vue](../bodytrue_front/src/views/Join_user.vue) | POST /auth/user_join | 일반 회원 가입 |
| [Join_trainer.vue](../bodytrue_front/src/views/Join_trainer.vue) | POST /auth/trainer_join | 트레이너 가입 |
| 가입 화면 공통 | POST /auth/email_check | 이메일 중복 확인 |
| 소셜 로그인 | POST /auth/kakaologin, /auth/naverlogin | 서버 측 공급자 검증 보완 필요 |

[라우터](../bodytrue_front/src/router/index.js)는 기존 /login, /join과 신규 유형 선택 및 역할별 경로, /login2를 함께 유지한다. [Vuex](../bodytrue_front/src/store/index.js)는 user와 trainer 상태를 구분하고 persistedstate에 저장한다.

## 2. 확인 사항 및 우선순위

### P0 — 인증 보안 (공개 배포 전 필수)

- [auth.js](../bodytrue_back/routes/auth.js)의 user_join, trainer_join은 요청 비밀번호를 별도 해싱 없이 INSERT에 전달하고 login_user, login_tr은 직접 문자열 비교한다. bcrypt 의존성은 있지만 이 경로에는 적용되어 있지 않다.
- 인증 요청 본문과 비밀번호를 로그에 출력하는 코드 및 비밀번호 필드를 응답에 포함하는 경로가 있다. 민감 정보 로그와 응답을 제거해야 한다.
- 카카오/네이버 서버 경로는 클라이언트에서 전달받은 이메일 및 이름을 기준으로 DB 조회/가입을 수행한다. 공급자가 증명한 신원인지 서버에서 검증하는 절차를 추가해야 한다. 이메일만으로 기존 계정에 연결하지 않는다.
- 비밀번호 찾기, 회원 차단 여부, 서버 측 권한 강제, DB 비밀번호 컬럼 길이 및 기존 계정 마이그레이션은 변경 전에 추가 검토한다. 프런트엔드 Vuex 상태를 서버 권한 증명으로 사용해서는 안 된다.

### P1 — 역할별 인증 및 중복 제거

- Login_user.vue와 Login_trainer.vue가 동일한 구현으로 일반 회원 API를 호출한다.
- 역할은 이메일 문자열이 아니라 선택된 경로/서버 확인 결과로 결정한다. 트레이너의 승인/차단 상태는 서버에서도 강제해야 한다.
- 가입 컴포넌트의 user_auth 초기값이 빈 문자열이다. 역할 초기값, 서버 역할 결정, 입력 검증을 정리한다.
- 가입 폼과 로그인 폼의 중복을 공통 컴포넌트/서비스로 줄인다. 기존 경로 호환성을 검토하고 임시 화면은 참조 확인 후 정리한다.

## 3. 제안 구조 (미구현)

- 공통 인증 UI: 역할을 명시한 로그인/가입 폼
- auth API 모듈: 역할에 따른 엔드포인트와 오류 처리
- 공통 입력 검증: 현재 8~20자 및 문자 유형 규칙 검토, 서버 검증 병행
- 서버 인증: bcrypt 기반 신규 저장 및 검증, 기존 계정은 승인된 마이그레이션 또는 재설정 정책 적용
- 소셜 인증: 서버에서 공급자 검증, 안전한 계정 연결
- 사용자/트레이너 상태: 기존 화면 호환성 유지, 불필요한 민감 필드 제외

## 4. QA 수용 기준 (예정)

| ID | 시나리오 | 기대 결과 |
| --- | --- | --- |
| AUTH-01 | 일반 회원 정상/실패 로그인 | 일반 회원 API 및 올바른 오류 처리 |
| AUTH-02 | 승인된 트레이너 로그인 | 트레이너 API 및 트레이너 상태 |
| AUTH-03 | 미승인/차단 계정 | 서버에서 정책대로 거부 |
| AUTH-04 | 회원/트레이너 가입 | 올바른 역할, 입력 검증, 해싱 저장 |
| AUTH-05 | 중복 이메일 및 잘못된 입력 | 서버 검증 및 명확한 오류 |
| AUTH-06 | 소셜 로그인 | 공급자 검증 성공만 허용 |
| AUTH-07 | 민감 정보 | 응답 및 로그에 비밀번호 없음 |
| AUTH-08 | 기존 사용자 및 라우트 | 승인된 전환 정책 및 회귀 테스트 |
| AUTH-09 | 권한 위조 | 서버에서 권한 없는 요청 거부 |

## 5. 작업 순서

1. 현행 분석 및 기준 브랜치 확보 (완료)
2. P0 인증 보안 수정과 기존 계정 전환 정책 설계
3. 공통 UI/API 및 역할 분기
4. UI/UX, 오류 처리, 접근성 개선
5. 테스트 작성, 실제 DB/API/UI 회귀 검증
6. 변경 전후 문서화 및 리뷰 후 병합

기존 DB 데이터와 인증 제공자 설정은 확보되지 않았으며 현재 코드는 실행하지 않았다. 비밀값 교체 및 실제 서비스 배포는 별도 작업이다. 이 문서는 구현 완료를 의미하지 않는다.
