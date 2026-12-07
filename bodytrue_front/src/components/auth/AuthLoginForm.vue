<template>
  <section class="auth-shell" aria-labelledby="login-title">
    <h1 id="login-title">{{ config.label }} 로그인</h1>
    <p>회원 유형에 맞는 계정으로 로그인해 주세요.</p>
    <router-link class="auth-link" to="/login_main">회원 유형 변경</router-link>
    <form @submit.prevent="submit" :aria-busy="busy">
      <label for="auth-email">이메일<span v-if="role === 'user'"> / 관리자 아이디</span></label>
      <input id="auth-email" v-model.trim="email" autocomplete="username" required :disabled="busy">
      <label for="auth-password">비밀번호</label>
      <input id="auth-password" v-model="password" type="password" autocomplete="current-password" required :disabled="busy">
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button type="submit" class="primary" :disabled="busy">{{ busy ? '로그인 중...' : '로그인' }}</button>
    </form>
    <router-link class="auth-link" :to="config.joinPath">회원가입</router-link>
    <div class="notice">
      <p>카카오·네이버 로그인, 아이디 및 비밀번호 찾기는 안전한 인증 기능 개선 중입니다.</p>
      <p>기존 평문 비밀번호 계정은 전환 정책이 마련되기 전까지 로그인할 수 없습니다.</p>
    </div>
  </section>
</template>
<script>
import { roleConfig, validateLogin, identityFor } from '../../auth/contract.mjs';
import { login } from '../../auth/api';
export default {
  name: 'AuthLoginForm',
  props: { role: { type: String, required: true } },
  data() { return { email: '', password: '', busy: false, error: '', attempt: 0 }; },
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
        if (current === this.attempt) { this.password = ''; this.busy = false; }
      }
    }
  }
};
</script>
<style src="./auth.css"></style>
