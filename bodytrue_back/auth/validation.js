const { validNewPassword } = require('./password');
const text = v => typeof v === 'string' ? v.trim() : '';
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^01[016789]-\d{3,4}-\d{4}$/;
function normalizeEmail(value) { return text(value).toLowerCase(); }
function validEmail(value) { return typeof value === 'string' && value.length <= 50 && emailPattern.test(value); }
function validateRegistration(body, legacy = false) {
    const data = { email: normalizeEmail(body.email), password: body.user_password,
        name: text(legacy ? body.username : body.user_name), gender: text(body.gender),
        postcode: text(body.postcode), address: text(legacy ? body.address : body.user_add1),
        detail: text(legacy ? body.address_detail : body.user_add2), phone: text(body.user_tel) };
    const errors = {};
    if (!validEmail(data.email)) errors.email = 'EMAIL_INVALID';
    if (!validNewPassword(data.password)) errors.password = 'PASSWORD_INVALID';
    if (!data.name || data.name.length > 30) errors.name = 'NAME_INVALID';
    if (!['M','F'].includes(data.gender)) errors.gender = 'GENDER_INVALID';
    if (!/^\d{5}$/.test(data.postcode)) errors.postcode = 'POSTCODE_INVALID';
    if (!data.address || data.address.length > 50) errors.address = 'ADDRESS_INVALID';
    if (data.detail.length > 50 || (body[legacy ? 'address_detail' : 'user_add2'] != null && typeof body[legacy ? 'address_detail' : 'user_add2'] !== 'string')) errors.detail = 'DETAIL_INVALID';
    if (!phonePattern.test(data.phone)) errors.phone = 'PHONE_INVALID';
    return { data, errors };
}
module.exports = { normalizeEmail, validEmail, validateRegistration };
