<template>
  <section class="auth-shell auth-shell--join" aria-labelledby="join-title">
    <div class="bt-auth-eyebrow"><span class="bt-step">02 / SIGN UP</span><router-link class="bt-back" to="/join_main">← 유형 변경</router-link></div>
    <span class="bt-role-label">{{ config.label }}</span>
    <h1 id="join-title">운동의 시작, BodyTrue.</h1>
    <p class="bt-intro">{{ config.label }} 가입 정보를 입력해 주세요. 별도 표시가 없는 항목은 필수입니다.</p>
    <form @submit.prevent="submit" :aria-busy="busy">
      <fieldset :disabled="busy" class="bt-form-fields">
        <section class="bt-form-section" aria-labelledby="account-heading">
          <h2 id="account-heading"><span>01</span> 계정 정보</h2>
          <div class="bt-field">
            <label for="join-email">이메일</label>
            <div class="bt-input-action">
              <input id="join-email" v-model.trim="form.email" type="email" autocomplete="email" placeholder="name@example.com" required @input="emailChecked = ''; emailMessage = ''" :aria-describedby="emailMessage ? 'join-email-status' : undefined">
              <button v-if="role === 'user'" type="button" class="bt-secondary" :disabled="checking || busy" @click="check">{{ checking ? '확인 중...' : '중복 확인' }}</button>
            </div>
            <p v-if="role === 'trainer'" class="bt-hint">트레이너 이메일 중복 확인 기능은 개선 예정입니다.</p>
            <p v-if="emailMessage" id="join-email-status" :class="emailChecked ? 'success' : 'bt-hint'" aria-live="polite">{{ emailMessage }}</p>
          </div>
          <div class="bt-field-grid">
            <div class="bt-field"><label for="join-password">비밀번호</label><div class="bt-password"><input id="join-password" v-model="form.password" :type="showPassword ? 'text' : 'password'" autocomplete="new-password" minlength="8" maxlength="20" required aria-describedby="join-password-rule"><button type="button" class="bt-password-toggle" :aria-pressed="showPassword" @click="showPassword = !showPassword">{{ showPassword ? '숨기기' : '보기' }}</button></div></div>
            <div class="bt-field"><label for="join-confirm">비밀번호 확인</label><input id="join-confirm" v-model="form.confirm" type="password" autocomplete="new-password" required></div>
          </div>
          <p id="join-password-rule" class="bt-hint">8~20자, 영문 대소문자·숫자·특수문자 중 세 종류 이상</p>
        </section>
        <section class="bt-form-section" aria-labelledby="personal-heading">
          <h2 id="personal-heading"><span>02</span> 기본 정보</h2>
          <div class="bt-field-grid">
            <div class="bt-field"><label for="join-name">이름</label><input id="join-name" v-model.trim="form.name" autocomplete="name" required></div>
            <div class="bt-field"><label for="join-gender">성별</label><select id="join-gender" v-model="form.gender" required><option value="">선택</option><option value="M">남성</option><option value="F">여성</option></select></div>
          </div>
          <div class="bt-field"><label for="join-phone">휴대전화번호</label><input id="join-phone" v-model.trim="form.phone" type="tel" autocomplete="tel" placeholder="010-1234-5678" required></div>
        </section>
        <section class="bt-form-section" aria-labelledby="address-heading">
          <h2 id="address-heading"><span>03</span> 주소 정보</h2>
          <div class="bt-field"><label for="join-postcode">우편번호</label><div class="bt-input-action"><input id="join-postcode" v-model.trim="form.postcode" autocomplete="postal-code" required><button type="button" class="bt-secondary" @click="searchAddress">주소 검색</button></div></div>
          <div class="bt-field"><label for="join-address">기본 주소</label><input id="join-address" v-model.trim="form.address" autocomplete="address-line1" required></div>
          <div class="bt-field"><label for="join-detail">상세 주소 <small>(선택)</small></label><input id="join-detail" v-model.trim="form.detail" autocomplete="address-line2"></div>
        </section>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <div v-if="role === 'trainer'" class="notice"><strong>트레이너 승인 안내</strong><p>가입 후 관리자 승인이 완료되어야 로그인할 수 있습니다.</p></div>
        <button type="submit" class="primary" :disabled="checking || busy"><span v-if="busy" class="bt-spinner" aria-hidden="true"></span>{{ busy ? '가입 처리 중...' : '회원가입' }}<span v-if="!busy" aria-hidden="true">→</span></button>
      </fieldset>
    </form>
    <p v-if="success" role="status" class="success bt-success-box">{{ success }}</p>
    <p class="bt-switch">이미 계정이 있나요? <router-link :to="config.loginPath">로그인</router-link></p>
  </section>
</template>
<script>
import { roleConfig, validateJoin, joinPayload } from '../../auth/contract.mjs';
import { register, checkEmail } from '../../auth/api';
const blank = () => ({ email:'', password:'', confirm:'', name:'', gender:'', postcode:'', address:'', detail:'', phone:'' });
export default {
  name: 'AuthJoinForm',
  props: { role: { type: String, required: true } },
  data() { return { form: blank(), busy:false, checking:false, emailChecked:'', emailMessage:'', error:'', success:'', active:true, showPassword:false }; },
  computed: { config() { return roleConfig(this.role); } },
  beforeUnmount() { this.active = false; this.form.password = ''; this.form.confirm = ''; },
  methods: {
    async check() {
      if (this.checking || this.busy) return;
      const email = this.form.email.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { this.emailMessage = '올바른 이메일을 입력해 주세요.'; return; }
      this.checking = true; this.emailChecked = ''; this.emailMessage = '';
      try {
        const data = await checkEmail(email);
        if (!this.active || this.form.email.trim() !== email) return;
        if (data.exists === false) { this.emailChecked = email; this.emailMessage = '사용 가능한 이메일입니다.'; }
        else this.emailMessage = '이미 등록되었거나 확인할 수 없는 이메일입니다.';
      } catch (error) { if (this.active) this.emailMessage = error.message; }
      finally { if (this.active) this.checking = false; }
    },
    searchAddress() {
      if (!window.daum || !window.daum.Postcode) { this.error = '주소 검색을 이용할 수 없습니다. 직접 입력해 주세요.'; return; }
      new window.daum.Postcode({ oncomplete: data => {
        if (!this.active) return;
        this.form.postcode = data.zonecode;
        this.form.address = data.userSelectedType === 'R' ? data.roadAddress : data.jibunAddress;
        this.error = '';
      }}).open();
    },
    async submit() {
      if (this.busy || this.checking) return;
      this.error = validateJoin(this.form); this.success = '';
      if (this.error) return;
      if (this.role === 'user' && this.emailChecked !== this.form.email.trim()) { this.error = '이메일 중복 확인을 먼저 진행해 주세요.'; return; }
      this.busy = true;
      try {
        await register(this.role, joinPayload(this.form));
        if (!this.active) return;
        this.form = blank(); this.emailChecked = ''; this.emailMessage = '';
        this.success = this.role === 'trainer' ? '가입 완료. 관리자 승인 후 로그인해 주세요.' : '가입 완료. 로그인해 주세요.';
      } catch (error) { if (this.active) this.error = error.message || '회원가입을 처리하지 못했습니다.'; }
      finally { if (this.active) { this.form.password = ''; this.form.confirm = ''; this.showPassword = false; this.busy = false; } }
    }
  }
};
</script>
<style src="./auth.css"></style>
