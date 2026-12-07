const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { validNewPassword, hashPassword, verifyPassword } = require('../auth/password');
const createAuthRouter = require('../auth/router');

const sample = 'Example!123';

test('password policy rejects short and weak inputs', () => {
    assert.equal(validNewPassword('short'), false);
    assert.equal(validNewPassword('abcdefgh'), false);
    assert.equal(validNewPassword(sample), true);
});
test('bcrypt hashes verify, plaintext and wrong passwords do not', async () => {
    const hash = await hashPassword(sample);
    assert.equal(hash.length, 60);
    assert.notEqual(hash, sample);
    assert.equal(await verifyPassword(sample, hash), true);
    assert.equal(await verifyPassword('Wrong!123', hash), false);
    assert.equal(await verifyPassword(sample, sample), false);
});
test('local auth API stores hashes, returns safe fields and rejects disabled routes', async () => {
    const calls = [];
    const hash = await hashPassword(sample);
    const db = { query(sql, params, cb) {
        calls.push({sql, params});
        if (/^INSERT/.test(sql)) { if (params[0] === 'race@example.test') return cb(Object.assign(new Error('private SQL detail'), {code:'ER_DUP_ENTRY'})); return cb(null, { affectedRows: 1 }); }
        if (/LIMIT 1/.test(sql)) return cb(null, params[0] === 'taken@example.test' ? [{user_no:1}] : []);
        if (/FROM trainer/.test(sql)) return cb(null, [{ tr_no: 2, tr_email: 'trainer@example.test', tr_name: 'Trainer', tr_pwd: hash, tr_admit: 0, tr_ban: 0 }]);
        return cb(null, [{ user_no: 1, user_email: 'user@example.test', user_name: 'User', user_pwd: hash, user_auth: 1, user_ban: 0 }]);
    }};
    const app = express();
    app.use(express.json());
    app.use('/auth', createAuthRouter(db));
    const server = app.listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));
    try {
        const post = async (route, body) => {
            const response = await fetch('http://127.0.0.1:' + server.address().port + '/auth/' + route, {
                method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(body)
            });
            return { status: response.status, body: await response.json() };
        };
        const login = await post('login_user', { email: 'user@example.test', pwd: sample });
        assert.equal(login.body.code, 200);
        assert.equal('user_pwd' in login.body.data, false);
        assert.equal(JSON.stringify(login.body).includes(hash), false);
        assert.equal((await post('login_user', { email: 'user@example.test', pwd: 'wrong' })).body.code, 401);
        assert.equal((await post('login_tr', { email: 'trainer@example.test', pwd: sample })).body.code, 403);
        const signup = await post('user_join', {email:'new@example.test', user_password:sample, user_name:'New', gender:'M', postcode:'00000', user_add1:'Test', user_tel:'010-0000-0000'});
        assert.equal(signup.body.code, 200);
        const payload = {email:'new@example.test', user_password:sample, user_name:'New', gender:'M', postcode:'00000', user_add1:'Test', user_tel:'010-0000-0000'};
        const invalid = await post('user_join', {...payload, postcode:'bad'});
        assert.equal(invalid.status, 400);
        assert.equal(invalid.body.errors.postcode, 'POSTCODE_INVALID');
        const taken = await post('trainer_join', {...payload,email:'Taken@example.test'});
        assert.equal(taken.status,409);
        const race = await post('user_join', {...payload,email:'race@example.test'});
        assert.equal(race.status,409);
        assert.equal(JSON.stringify(race.body).includes('private SQL detail'),false);
        const check = await post('email_check',{role:'trainer',email:'taken@example.test'});
        assert.equal(check.body.exists,true);
        assert.equal((await post('email_check',{role:'invalid',email:'new@example.test'})).status,400);
        const inserted = calls.find(c => /^INSERT/.test(c.sql)).params[1];
        assert.equal(await verifyPassword(sample, inserted), true);
        for (const route of ['findPw_user','findPw_tr','findId_user','findId_tr','kakaologin','naverlogin']) {
            assert.equal((await post(route, {})).status, 503);
        }
    } finally {
        server.closeAllConnections?.();
        await new Promise(resolve => server.close(resolve));
    }
});
