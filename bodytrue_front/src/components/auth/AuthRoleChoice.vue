<template>
  <section class="auth-shell">
    <h1>{{ mode === 'join' ? '회원가입' : '로그인' }}</h1>
    <p>이용할 회원 유형을 선택해 주세요.</p>
    <router-link class="auth-link" :to="mode === 'join' ? '/join_user' : '/login_user'">일반 회원</router-link>
    <router-link class="auth-link" :to="mode === 'join' ? '/join_trainer' : '/login_trainer'">트레이너</router-link>
    <p v-if="mode === 'login'" class="notice">관리자 계정은 일반 회원 로그인 화면에서 이용할 수 있습니다.</p>
  </section>
</template>
<script>
export default { name: 'AuthRoleChoice', props: { mode: { type: String, required: true } } };
</script>
<style src="./auth.css"></style>
