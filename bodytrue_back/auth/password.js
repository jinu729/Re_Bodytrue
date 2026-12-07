const bcrypt = require('bcrypt');

const COST = 12;
const BCRYPT_HASH = /^\$2[ab]\$(?:0[4-9]|[12]\d|3[01])\$[./A-Za-z0-9]{53}$/;

function validNewPassword(value) {
    if (typeof value !== 'string' || value.length < 8 || value.length > 20 || Buffer.byteLength(value, 'utf8') > 72) return false;
    const groups = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9\s]/];
    return groups.filter(pattern => pattern.test(value)).length >= 3;
}

async function hashPassword(value) {
    if (!validNewPassword(value)) throw new TypeError('Invalid password');
    return bcrypt.hash(value, COST);
}

async function verifyPassword(value, stored) {
    if (typeof value !== 'string' || !value.length || Buffer.byteLength(value, 'utf8') > 72) return false;
    // Fail closed: never authenticate against a legacy plaintext password.
    if (typeof stored !== 'string' || !BCRYPT_HASH.test(stored)) return false;
    // Reject unexpectedly expensive hashes to bound verification work.
    if (Number(stored.slice(4, 6)) > 14) return false;
    return bcrypt.compare(value, stored);
}

module.exports = { validNewPassword, hashPassword, verifyPassword };
