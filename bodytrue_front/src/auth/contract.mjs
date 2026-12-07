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
  if (status >= 400) throw new Error(authError(status));
  if (!data || data.code !== 200) throw new Error(authError(data && data.code));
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

export function validateJoin(form) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return '올바른 이메일을 입력해 주세요.';
  const p = form.password;
  if (typeof p !== 'string' || p.length < 8 || p.length > 20 || new TextEncoder().encode(p).length > 72 ||
      [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9\s]/].filter(re => re.test(p)).length < 3) return '비밀번호는 8~20자, 영문 대소문자·숫자·특수문자 중 세 종류 이상이어야 합니다.';
  if (p !== form.confirm) return '비밀번호가 일치하지 않습니다.';
  if (!form.name.trim() || !['M', 'F'].includes(form.gender)) return '이름과 성별을 입력해 주세요.';
  if (!form.postcode.trim() || !form.address.trim()) return '우편번호와 주소를 입력해 주세요.';
  if (!/^01[016789]-\d{3,4}-\d{4}$/.test(form.phone.trim())) return '휴대전화번호를 010-1234-5678 형식으로 입력해 주세요.';
  return '';
}

export function joinPayload(form) {
  return { email: form.email.trim(), user_password: form.password, user_name: form.name.trim(), gender: form.gender,
    postcode: form.postcode.trim(), user_add1: form.address.trim(), user_add2: form.detail.trim(), user_tel: form.phone.trim() };
}
