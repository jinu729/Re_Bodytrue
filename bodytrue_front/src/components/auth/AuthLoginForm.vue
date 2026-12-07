<template>
  <section class="auth-shell" aria-labelledby="login-title">
    <div class="bt-auth-eyebrow"><span class="bt-step">02 / LOGIN</span><router-link class="bt-back" to="/login_main">← 유형 변경</router-link></div>
    <span class="bt-role-label">{{ config.label }}</span>
    <h1 id="login-title">다시 만나서 반가워요.</h1>
    <p class="bt-intro">{{ config.label }} 계정으로 로그인해 주세요.</p>
    <form @submit.prevent="submit" :aria-busy="busy">
      <div class="bt-field">
        <label for="auth-email">이메일<span v-if="role === 'user'"> / 관리자 아이디</span></label>
        <input id="auth-email" v-model.trim="email" autocomplete="username" maxlength="50" @input="error = ''" placeholder="계정 입력" required :disabled="busy">
      </div>
      <div class="bt-field">
        <label for="auth-password">비밀번호</label>
        <div class="bt-password">
          <input id="auth-password" v-model="password" :type="showPassword ? 'text' : 'password'" autocomplete="current-password" @input="error = ''" placeholder="비밀번호 입력" required :disabled="busy">
          <button type="button" class="bt-password-toggle" :aria-pressed="showPassword" :disabled="busy" @click="showPassword = !showPassword">{{ showPassword ? '숨기기' : '보기' }}</button>
        </div>
      </div>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button type="submit" class="primary" :disabled="busy"><span v-if="busy" class="bt-spinner" aria-hidden="true"></span>{{ busy ? '로그인 중...' : '로그인' }}<span v-if="!busy" aria-hidden="true">→</span></button>
    </form>
    <p class="bt-switch">아직 계정이 없으신가요? <router-link :to="config.joinPath">회원가입</router-link></p>
    <div class="bt-divider"><span>현재 이용 제한 기능</span></div>
    <div class="bt-social-grid">
      <div class="bt-social"><span class="bt-social-mark bt-kakao" aria-hidden="true">K</span>카카오 로그인 <small>준비 중</small></div>
      <div class="bt-social"><span class="bt-social-mark bt-naver" aria-hidden="true">N</span>네이버 로그인 <small>준비 중</small></div>
    </div>
    <div class="notice"><strong>인증 기능 개선 안내</strong><p>아이디·비밀번호 찾기와 소셜 로그인은 현재 제한됩니다. 기존 평문 비밀번호 계정은 전환 정책 마련 전까지 로그인할 수 없습니다.</p></div>
  </section>
</template>
<script>
import { roleConfig, validateLogin, identityFor } from '../../auth/contract.mjs';
import { login } from '../../auth/api';
export default {
  name: 'AuthLoginForm',
  props: { role: { type: String, required: true } },
  data() { return { email: '', password: '', busy: false, error: '', attempt: 0, showPassword: false }; },
  computed: { config() { return roleConfig(this.role); } },
  beforeUnmount() { this.attempt++; this.password = ''; },
  methods: {
    async submit() {
      if (this.busy) return;
      this.error = validateLogin(this);
      if (this.error) return;
      this.busy = true;
      const current = ++this.attempt;
      try {
        const result = await login(this.role, { email: this.email.trim(), pwd: this.password });
        if (current !== this.attempt) return;
        const identity = identityFor(this.role, result);
        this.$store.commit('setUser', identity.user);
        this.$store.commit('setTrainer', identity.trainer);
        await this.$router.replace(identity.destination);
      } catch (error) {
        if (current === this.attempt) this.error = error.message || '로그인 요청을 처리하지 못했습니다.';
      } finally {
        if (current === this.attempt) { this.password = ''; this.showPassword = false; this.busy = false; }
      }
    }
  }
};
</script>
<style src="./auth.css"></style>
