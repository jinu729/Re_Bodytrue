<template>
  <section class="auth-shell" aria-labelledby="join-title">
    <h1 id="join-title">{{ config.label }} 회원가입</h1>
    <router-link class="auth-link" to="/join_main">회원 유형 변경</router-link>
    <form @submit.prevent="submit" :aria-busy="busy">
      <fieldset :disabled="busy" style="border:0;padding:0;margin:0;min-width:0">
        <label for="join-email">이메일</label>
        <input id="join-email" v-model.trim="form.email" type="email" autocomplete="email" required @input="emailChecked = ''">
        <button v-if="role === 'user'" type="button" :disabled="checking || busy" @click="check"> {{ checking ? '확인 중...' : '이메일 중복 확인' }} </button>
        <p v-else class="notice">트레이너 이메일 중복 확인 API는 개선 예정입니다.</p>
        <p v-if="emailMessage" aria-live="polite">{{ emailMessage }}</p>
        <label for="join-password">비밀번호</label>
        <input id="join-password" v-model="form.password" type="password" autocomplete="new-password" minlength="8" maxlength="20" required>
        <p>8~20자, 영문 대소문자·숫자·특수문자 중 세 종류 이상</p>
        <label for="join-confirm">비밀번호 확인</label>
        <input id="join-confirm" v-model="form.confirm" type="password" autocomplete="new-password" required>
        <label for="join-name">이름</label>
        <input id="join-name" v-model.trim="form.name" autocomplete="name" required>
        <label for="join-gender">성별</label>
        <select id="join-gender" v-model="form.gender" required><option value="">선택</option><option value="M">남성</option><option value="F">여성</option></select>
        <label for="join-postcode">우편번호</label>
        <input id="join-postcode" v-model.trim="form.postcode" autocomplete="postal-code" required>
        <button type="button" @click="searchAddress">주소 검색</button>
        <label for="join-address">기본 주소</label>
        <input id="join-address" v-model.trim="form.address" autocomplete="address-line1" required>
        <label for="join-detail">상세 주소</label>
        <input id="join-detail" v-model.trim="form.detail" autocomplete="address-line2">
        <label for="join-phone">휴대전화번호</label>
        <input id="join-phone" v-model.trim="form.phone" type="tel" autocomplete="tel" placeholder="010-1234-5678" required>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <p v-if="role === 'trainer'" class="notice">가입 후 관리자 승인이 필요합니다.</p>
        <button type="submit" class="primary" :disabled="checking || busy">{{ busy ? '가입 처리 중...' : '회원가입' }}</button>
      </fieldset>
    </form>
    <p v-if="success" role="status" class="success">{{ success }}</p>
    <router-link class="auth-link" :to="config.loginPath">로그인으로 이동</router-link>
  </section>
</template>
<script>
import { roleConfig, validateJoin, joinPayload } from '../../auth/contract.mjs';
import { register, checkEmail } from '../../auth/api';
const blank = () => ({ email:'', password:'', confirm:'', name:'', gender:'', postcode:'', address:'', detail:'', phone:'' });
export default {
  name: 'AuthJoinForm',
  props: { role: { type: String, required: true } },
  data() { return { form: blank(), busy:false, checking:false, emailChecked:'', emailMessage:'', error:'', success:'', active:true }; },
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
      finally { if (this.active) { this.form.password = ''; this.form.confirm = ''; this.busy = false; } }
    }
  }
};
</script>
<style src="./auth.css"></style>
