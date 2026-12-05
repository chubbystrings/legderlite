<script setup lang="ts">
import { useWorkspaceStore } from '~/stores/workspace'

const workspace = useWorkspaceStore()
const route = useRoute()

const email = ref('demo@ledgerlite.ng')
const password = ref('LedgerLite2026!')
const errorMsg = ref('')
const loading = ref(false)

async function handleLogin() {
  errorMsg.value = ''
  loading.value = true
  try {
    await $fetch('/api/auth/login', {
      method: 'POST',
      body: {
        email: email.value,
        password: password.value,
      },
    })
    await workspace.fetchSession()
    const redirectPath = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
      ? route.query.redirect
      : '/'
    await navigateTo(redirectPath)
  } catch (err: any) {
    errorMsg.value = err?.statusMessage || err?.message || 'Sign-in failed.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-card">
    <p class="eyebrow">LedgerLite Workspace</p>
    <h1>Sign in to your account</h1>
    <p class="subtitle">
      Demo account: <code>demo@ledgerlite.ng</code> / <code>LedgerLite2026!</code>
    </p>

    <form class="login-form" @submit.prevent="handleLogin">
      <div class="field">
        <label for="login-email">Email address</label>
        <input id="login-email" v-model="email" type="email" data-testid="login-email" required />
      </div>

      <div class="field">
        <label for="login-password">Password</label>
        <input id="login-password" v-model="password" type="password" data-testid="login-password" required />
      </div>

      <p v-if="errorMsg" class="error-box" data-testid="login-error">{{ errorMsg }}</p>

      <button type="submit" class="btn-login" data-testid="login-submit" :disabled="loading">
        {{ loading ? 'Signing in...' : 'Sign in' }}
      </button>
    </form>
  </div>
</template>

<style scoped>
.login-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 28px;
  margin-top: 24px;
}

.eyebrow {
  margin: 0 0 6px;
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  color: #065f46;
}

h1 {
  margin: 0 0 6px;
  font-size: 1.55rem;
}

.subtitle {
  margin: 0 0 20px;
  color: #475569;
  font-size: 0.88rem;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #334155;
}

.field input {
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 0.92rem;
}

.error-box {
  margin: 0;
  color: #b91c1c;
  font-size: 0.86rem;
  font-weight: 600;
}

.btn-login {
  padding: 11px 16px;
  border-radius: 8px;
  border: none;
  background: #065f46;
  color: #ffffff;
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
}
</style>
