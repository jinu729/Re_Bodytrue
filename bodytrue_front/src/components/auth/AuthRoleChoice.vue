<template>
  <section class="auth-shell auth-shell--choice" aria-labelledby="choice-title">
    <div class="bt-auth-eyebrow"><span class="bt-step">01 / ACCOUNT TYPE</span></div>
    <h1 id="choice-title">{{ mode === 'join' ? '어떤 회원으로 시작할까요?' : '어떤 계정으로 로그인할까요?' }}</h1>
    <p class="bt-intro">회원 유형에 맞는 서비스를 이용해 보세요.</p>
    <div class="bt-role-grid">
      <router-link class="bt-role-card" :to="mode === 'join' ? '/join_user' : '/login_user'">
        <span class="bt-role-icon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="10" r="5" stroke="currentColor" stroke-width="2"/><path d="M6 27v-3a10 10 0 0 1 20 0v3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>
        <span class="bt-role-name">일반 회원</span><span class="bt-role-description">나에게 맞는 운동 프로그램을 찾고 예약해요.</span><span class="bt-role-cta">{{ mode === 'join' ? '회원가입' : '로그인' }} <span aria-hidden="true">→</span></span>
      </router-link>
      <router-link class="bt-role-card" :to="mode === 'join' ? '/join_trainer' : '/login_trainer'">
        <span class="bt-role-icon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M5 10v12M10 7v18M22 7v18M27 10v12M10 16h12M2 16h3M27 16h3" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></span>
        <span class="bt-role-name">트레이너</span><span class="bt-role-description">운동 프로그램을 등록하고 회원을 관리해요.</span><span class="bt-role-cta">{{ mode === 'join' ? '회원가입' : '로그인' }} <span aria-hidden="true">→</span></span>
      </router-link>
    </div>
    <p v-if="mode === 'login'" class="notice">관리자 계정은 일반 회원 로그인 화면에서 이용할 수 있습니다.</p>
    <p class="bt-switch"><router-link :to="mode === 'join' ? '/login_main' : '/join_main'">{{ mode === 'join' ? '이미 계정이 있어요 · 로그인' : '처음 방문했어요 · 회원가입' }}</router-link></p>
  </section>
</template>
<script>
export default { name: 'AuthRoleChoice', props: { mode: { type: String, required: true } } };
</script>
<style src="./auth.css"></style>
