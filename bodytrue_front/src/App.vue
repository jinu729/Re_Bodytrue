<template>
  <div>
    <AuthLayout v-if="isAuthRoute" :wide="isJoinForm">
      <router-view :key="$route.path" />
    </AuthLayout>
    <template v-else>
      <Header />
      <router-view />
    </template>
  </div>
</template>

<script>
import Header from './layouts/Header.vue';
import AuthLayout from './components/auth/AuthLayout.vue';
// import Footer from './layouts/Footer.vue';
export default {
  components: { Header, AuthLayout },
  watch: {
    isAuthRoute: { immediate: true, handler(value) { document.body.classList.toggle('bt-auth-body', value); } }
  },
  beforeUnmount() { document.body.classList.remove('bt-auth-body'); },
  computed: {
    isAuthRoute() { return ['Login','Login_main','Login_user','Login_trainer','Login2','Join','Join_main','Join_user','Join_trainer','UserUpdate','TrainerUpdate'].includes(this.$route.name); },
    isJoinForm() { return ['Join_user','Join_trainer'].includes(this.$route.name); },
    user() {
      return this.$store.state.user;
    }
  }
}
</script>
<style>
@font-face {
     font-family: 'S-CoreDream-3Light';
     src: url('https://fastly.jsdelivr.net/gh/projectnoonnu/noonfonts_six@1.2/S-CoreDream-3Light.woff') format('woff');
     font-weight: normal;
     font-style: normal;
}
*{
    margin: 0;
    padding: 0;
    font-family: 'S-CoreDream-3Light';
}
ul{list-style: none;}
a:link, a:visited{
    text-decoration: none;
    color: #333;
}
html, body{
    width: 100%;
}
body{
    background-color: #fff;
    min-width: 1280px;
    line-height: 1.5;
}   
body.bt-auth-body { min-width: 0; }
</style>