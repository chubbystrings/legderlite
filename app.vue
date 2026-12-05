<script setup lang="ts">
const route = useRoute()
const isLoginRoute = computed(() => route.path === '/login')
</script>

<template>
  <div class="app-shell">
    <AppNavbar />
    <div :class="['workspace-body', { 'login-body': isLoginRoute }]">
      <AppSidebar v-if="!isLoginRoute" />
      <main class="main-content">
        <NuxtPage />
      </main>
    </div>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  background-color: #f8fafc;
  color: #0f172a;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.workspace-body {
  max-width: 1360px;
  margin: 0 auto;
  padding: 24px 20px 64px;
  display: flex;
  gap: 24px;
  align-items: flex-start;
}

.workspace-body.login-body {
  display: block;
  max-width: 520px;
}

.main-content {
  flex: 1;
  min-width: 0;
}

@media (max-width: 860px) {
  .workspace-body {
    flex-direction: column;
  }
}
</style>
