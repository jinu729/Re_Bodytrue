BodyTrue
=============
트레이너 1:1 매칭 예약 프로젝트

BodyTrue_backend
--
### Project setup
```
npm install
```
### Compiles and hot-reloads for development
```
npm start
```
BodyTrue_frontend
-- 
### Project setup
```
npm install
```
### Compiles and hot-reloads for development
```
npm run serve
```

## Environment configuration

Before starting the backend, copy `bodytrue_back/.env.example` to `bodytrue_back/.env` and fill in the local MySQL connection values (`DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`). The server requires these values at startup. Never commit the populated file. Optional Naver OAuth variables are reserved for the currently commented-out server-side OAuth flow.

Previously exposed credentials must be rotated or revoked at their providers. This change protects the current source tree; historical commits are not rewritten. Run the project locally to verify database and login behavior after configuration.
