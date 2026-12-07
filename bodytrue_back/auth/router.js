const express = require('express');
const { hashPassword, verifyPassword } = require('../auth/password');
const { normalizeEmail, validEmail, validateRegistration } = require('./validation');

// Keep the existing JSON code contract for local login and registration.
function createAuthRouter(db) {
    const router = express.Router();
    const query = (sql, params) => new Promise((resolve, reject) => {
        db.query(sql, params, (error, results) => error ? reject(error) : resolve(results));
    });
    const fail = (res, code, message, errors) => res.status(code === 402 ? 403 : code).json({ code, message, ...(errors ? { errors } : {}) });
    const guarded = handler => async (req, res) => {
        try {
            await handler(req, res);
        } catch (error) {
            if (error && error.code === 'ER_DUP_ENTRY') return fail(res, 409, '이미 등록된 이메일입니다.', { email: 'EMAIL_DUPLICATE' });
            // Do not log request bodies, SQL errors, passwords or hashes.
            console.error('[auth] request failed');
            if (!res.headersSent) return fail(res, 500, '인증 요청 처리 중 오류가 발생했습니다.');
        }
    };
    const isText = value => typeof value === 'string' && value.trim().length > 0;
    const lookupEmail = (role, email) => query(role === 'trainer'
        ? 'SELECT tr_no FROM trainer WHERE tr_email = ? LIMIT 1'
        : 'SELECT user_no FROM user WHERE user_email = ? LIMIT 1', [email]);
    const registration = (role, legacy = false) => guarded(async (req, res) => {
        const { data, errors } = validateRegistration(req.body || {}, legacy);
        if (Object.keys(errors).length) return fail(res, 400, '회원가입 입력값을 확인해 주세요.', errors);
        // This lookup improves UX; the database UNIQUE index is the concurrency guarantee.
        if ((await lookupEmail(role, data.email)).length) return fail(res, 409, '이미 등록된 이메일입니다.', { email: 'EMAIL_DUPLICATE' });
        const hashed = await hashPassword(data.password);
        const sql = role === 'trainer'
            ? 'INSERT INTO trainer (tr_email,tr_pwd,tr_name,tr_sex,tr_addno,tr_add1,tr_add2,tr_tel) VALUES (?,?,?,?,?,?,?,?)'
            : 'INSERT INTO user (user_email,user_pwd,user_name,user_sex,user_addno,user_add1,user_add2,user_tel) VALUES (?,?,?,?,?,?,?,?)';
        await query(sql, [data.email, hashed, data.name, data.gender, data.postcode, data.address, data.detail, data.phone]);
        return fail(res, 200, '회원가입 성공');
    });
    router.post('/join', registration('user', true));
    router.post('/user_join', registration('user'));
    router.post('/trainer_join', registration('trainer'));

    router.post('/login_user', guarded(async (req, res) => {
        const { email: rawEmail, pwd } = req.body || {};
        const email = normalizeEmail(rawEmail);
        if (!isText(email) || email.length > 50 || typeof pwd !== 'string' || !pwd.length || Buffer.byteLength(pwd, 'utf8') > 72) return fail(res, 401, '로그인 정보를 확인해 주세요.');
        const rows = await query('SELECT user_no,user_email,user_name,user_pwd,user_auth,user_ban FROM user WHERE user_email = ?', [email]);
        const user = rows[0];
        if (!user || !(await verifyPassword(pwd, user.user_pwd))) return fail(res, 401, '로그인 정보를 확인해 주세요.');
        if (Number(user.user_ban) !== 0 || user.user_ban == null) return fail(res, 402, '정지되었습니다 관리자에게 문의하시기 바랍니다.');
        if (![0, 1].includes(user.user_auth)) return fail(res, 403, '허가되지 않은 사용자 유형입니다.');
        const data = { user_no: user.user_no, user_email: user.user_email, user_name: user.user_name };
        return res.json({ code: 200, message: '로그인 성공', data, email: user.user_email, user_no: user.user_no, user_auth: user.user_auth });
    }));
    router.post('/login_tr', guarded(async (req, res) => {
        const { email: rawEmail, pwd } = req.body || {};
        const email = normalizeEmail(rawEmail);
        if (!isText(email) || email.length > 50 || typeof pwd !== 'string' || !pwd.length || Buffer.byteLength(pwd, 'utf8') > 72) return fail(res, 401, '로그인 정보를 확인해 주세요.');
        const rows = await query('SELECT tr_no,tr_email,tr_name,tr_pwd,tr_admit,tr_ban FROM trainer WHERE tr_email = ?', [email]);
        const tr = rows[0];
        if (!tr || !(await verifyPassword(pwd, tr.tr_pwd))) return fail(res, 401, '로그인 정보를 확인해 주세요.');
        if (Number(tr.tr_ban) !== 0 || tr.tr_ban == null) return fail(res, 402, '정지되었습니다 관리자에게 문의하시기 바랍니다.');
        if (Number(tr.tr_admit) !== 1) return fail(res, 403, '트레이너 승인 후 이용할 수 있습니다.');
        const data = { tr_no: tr.tr_no, tr_email: tr.tr_email, tr_name: tr.tr_name, tr_admit: tr.tr_admit };
        return res.json({ code: 200, message: '로그인 성공', data, email: tr.tr_email, tr_no: tr.tr_no, tr_admit: tr.tr_admit });
    }));
    router.post('/email_check', guarded(async (req, res) => {
        const { email: rawEmail, role = 'user' } = req.body || {};
        const email = normalizeEmail(rawEmail);
        if (!['user', 'trainer'].includes(role) || !validEmail(email)) return fail(res, 400, '이메일을 확인해 주세요.', { email: 'EMAIL_INVALID' });
        const rows = await lookupEmail(role, email);
        return res.json({ code: 200, exists: rows.length > 0, message: rows.length ? '존재하는 이메일입니다.' : '사용가능한 이메일입니다.' });
    }));

    // These legacy flows cannot prove account ownership. Keep their routes but fail closed
    // until verified identity / reset-token and provider-token flows are implemented.
    const unavailable = (req, res) => res.status(503).json({ code: 503, message: '안전한 본인 인증 기능 개선 후 이용할 수 있습니다.' });
    for (const route of ['/findPw_user', '/findPw_tr', '/findId_user', '/findId_tr', '/kakaologin', '/naverlogin']) {
        router.post(route, unavailable);
    }
    return router;
}
module.exports = createAuthRouter;
