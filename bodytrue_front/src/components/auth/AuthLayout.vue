<template>
  <div class="bt-auth-page">
    <header class="bt-auth-top">
      <router-link to="/" class="bt-wordmark" aria-label="BodyTrue 홈">BODY<span>TRUE</span><span class="bt-brand-dot" aria-hidden="true"></span></router-link>
      <router-link to="/" class="bt-home-link">서비스 홈 <span aria-hidden="true">↗</span></router-link>
    </header>
    <main class="bt-auth-layout" :class="{ 'bt-auth-layout--wide': wide }">
      <aside class="bt-auth-brand" aria-label="BodyTrue 서비스 소개">
        <div class="bt-brand-content">
          <span class="bt-brand-kicker">TRAIN BETTER · LIVE BETTER</span>
          <h2>나에게 맞는 운동,<br>더 나은 내일.</h2>
          <p>나에게 맞는 트레이너와 운동 프로그램을 만나고, 나만의 운동 여정을 시작하세요.</p>
          <div class="bt-brand-tags"><span>01 · MATCH</span><span>02 · BOOK</span><span>03 · TRAIN</span></div>
        </div>
        <div class="bt-brand-art" aria-hidden="true">
          <svg viewBox="0 0 320 250" fill="none">
            <circle cx="175" cy="130" r="105" stroke="currentColor" stroke-opacity=".22"/>
            <circle cx="175" cy="130" r="78" stroke="currentColor" stroke-opacity=".28"/>
            <circle cx="175" cy="130" r="51" stroke="currentColor" stroke-opacity=".34"/>
            <path d="M23 190 81 132 123 159 201 78 249 110 300 37" stroke="#c6f55b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="201" cy="78" r="8" fill="#c6f55b"/>
            <circle cx="300" cy="37" r="8" fill="#c6f55b"/>
          </svg>
        </div>
        <span class="bt-brand-foot">BODYTRUE / FITNESS EXPERIENCE</span>
      </aside>
      <div class="bt-auth-main"><slot /></div>
    </main>
    <footer class="bt-auth-footer"><span>© BodyTrue · Portfolio project</span><span>인증 기능 개선 버전</span></footer>
  </div>
</template>
<script>
export default { name: 'AuthLayout', props: { wide: { type: Boolean, default: false } } };
</script>
<style src="./auth.css"></style>
