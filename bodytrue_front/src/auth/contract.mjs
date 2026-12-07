export const ROLES = Object.freeze({
  user: Object.freeze({ label: '일반 회원', login: '/login_user', join: '/user_join', loginPath: '/login_user', joinPath: '/join_user' }),
  trainer: Object.freeze({ label: '트레이너', login: '/login_tr', join: '/trainer_join', loginPath: '/login_trainer', joinPath: '/join_trainer' })
});
export const LIMITED_MESSAGE = '안전한 본인 인증 기능을 준비 중입니다. 현재 이용할 수 없습니다.';
export const EMPTY_USER = () => ({ user_email: '', user_no: '', user_auth: '' });
export const EMPTY_TRAINER = () => ({ tr_email: '', tr_no: '', tr_admit: '' });

export function roleConfig(role) {
  if (!Object.prototype.hasOwnProperty.call(ROLES, role)) throw new Error('지원하지 않는 회원 유형입니다.');
  return ROLES[role];
}

export function authError(code) {
  const messages = {
    400: '입력값을 다시 확인해 주세요.',
    401: '이메일 또는 비밀번호를 확인해 주세요. 기존 계정은 비밀번호 재설정이 필요할 수 있습니다.',
    402: '정지된 계정입니다. 관리자에게 문의해 주세요.',
    403: '승인 또는 이용 권한을 확인해 주세요.',
    404: '요청한 정보를 찾을 수 없습니다.',
    409: '이미 등록된 정보입니다.',
    429: '요청이 많습니다. 잠시 후 다시 시도해 주세요.',
    500: '서버에서 요청을 처리하지 못했습니다.',
    503: LIMITED_MESSAGE
  };
  return messages[Number(code)] || '요청을 처리하지 못했습니다. 다시 시도해 주세요.';
}

export function parseResponse(status, data) {
  if (status >= 400 || !data || data.code !== 200) {
    const code = status >= 400 ? (status === 403 && data && data.code === 402 ? 402 : status) : data && data.code;
    const error = new Error(authError(code));
    error.code = code;
    error.fields = safeFieldErrors(data && data.errors);
    throw error;
  }
  return data;
}

export function identityFor(role, data) {
  roleConfig(role);
  if (role === 'trainer') {
    if (!Number.isInteger(data.tr_no) || data.tr_no <= 0 || typeof data.email !== 'string' || !data.email || data.tr_admit !== 1) throw new Error(authError(403));
    return { user: EMPTY_USER(), trainer: { tr_email: data.email, tr_no: data.tr_no, tr_admit: 1 }, destination: '/trainer' };
  }
  if (!Number.isInteger(data.user_no) || data.user_no <= 0 || typeof data.email !== 'string' || !data.email || ![0, 1].includes(data.user_auth)) throw new Error(authError(403));
  return { user: { user_email: data.email, user_no: data.user_no, user_auth: data.user_auth }, trainer: EMPTY_TRAINER(), destination: data.user_auth === 0 ? '/admin' : '/' };
}

export function validateLogin(form) {
  if (!String(form.email || '').trim() || !form.password) return '이메일(관리자 아이디)과 비밀번호를 입력해 주세요.';
  return '';
}

export function validateJoin(form) { return Object.values(joinErrors(form))[0] || ''; }

export function joinPayload(form) {
  return { email: normalizeEmail(form.email), user_password: form.password, user_name: form.name.trim(), gender: form.gender,
    postcode: form.postcode.trim(), user_add1: form.address.trim(), user_add2: form.detail.trim(), user_tel: form.phone.trim() };
}

export const normalizeEmail = value => String(value || '').trim().toLowerCase();
export const validEmail = value => value.length <= 50 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
export function passwordChecks(value) {
  const p = typeof value === 'string' ? value : '';
  return [
    { key:'length', label:'8~20자', ok:p.length >= 8 && p.length <= 20 },
    { key:'groups', label:'문자 유형 3종 이상', ok:[/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9\s]/].filter(re=>re.test(p)).length >= 3 },
    { key:'bytes', label:'UTF-8 72바이트 이하', ok:p.length > 0 && new TextEncoder().encode(p).length <= 72 }
  ];
}
export const FIELD_MESSAGES = Object.freeze({
  EMAIL_INVALID:'올바른 이메일을 입력해 주세요. (최대 50자)', EMAIL_DUPLICATE:'이미 등록된 이메일입니다.',
  PASSWORD_INVALID:'비밀번호 조건을 확인해 주세요.', NAME_INVALID:'이름을 1~30자로 입력해 주세요.',
  GENDER_INVALID:'성별을 선택해 주세요.', POSTCODE_INVALID:'우편번호 5자리를 입력해 주세요.',
  ADDRESS_INVALID:'기본 주소를 1~50자로 입력해 주세요.', DETAIL_INVALID:'상세 주소는 50자 이하로 입력해 주세요.',
  PHONE_INVALID:'휴대전화번호를 010-1234-5678 형식으로 입력해 주세요.'
});
export function joinErrors(form) {
  const errors = {};
  if (!validEmail(normalizeEmail(form.email))) errors.email = FIELD_MESSAGES.EMAIL_INVALID;
  if (!passwordChecks(form.password).every(c=>c.ok)) errors.password = FIELD_MESSAGES.PASSWORD_INVALID;
  if (!form.confirm || form.password !== form.confirm) errors.confirm = '비밀번호가 일치하지 않습니다.';
  if (!form.name.trim() || form.name.trim().length > 30) errors.name = FIELD_MESSAGES.NAME_INVALID;
  if (!['M','F'].includes(form.gender)) errors.gender = FIELD_MESSAGES.GENDER_INVALID;
  if (!/^\d{5}$/.test(form.postcode.trim())) errors.postcode = FIELD_MESSAGES.POSTCODE_INVALID;
  if (!form.address.trim() || form.address.trim().length > 50) errors.address = FIELD_MESSAGES.ADDRESS_INVALID;
  if (form.detail.trim().length > 50) errors.detail = FIELD_MESSAGES.DETAIL_INVALID;
  if (!/^01[016789]-\d{3,4}-\d{4}$/.test(form.phone.trim())) errors.phone = FIELD_MESSAGES.PHONE_INVALID;
  return errors;
}
export function safeFieldErrors(errors) {
  const result = {};
  for (const key of ['email','password','name','gender','postcode','address','detail','phone']) {
    const code = errors && errors[key];
    if (Object.prototype.hasOwnProperty.call(FIELD_MESSAGES, code)) result[key] = FIELD_MESSAGES[code];
  }
  return result;
}
