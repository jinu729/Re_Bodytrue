import { roleConfig, parseResponse } from './contract.mjs';
const base = (process.env.VUE_APP_API_BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');

async function post(path, payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  let response;
  try {
    response = await fetch(base + '/auth' + path, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload), signal: controller.signal
    });
    let data = null;
    try { data = await response.json(); } catch { /* no raw server response shown */ }
    return parseResponse(response.status, data);
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('요청 시간이 초과되었습니다. 다시 시도해 주세요.');
    if (!response) throw new Error('서버 연결을 확인해 주세요.');
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
export const login = (role, payload) => post(roleConfig(role).login, payload);
export const register = (role, payload) => post(roleConfig(role).join, payload);
export const checkEmail = (role, email) => post('/email_check', { role, email });
