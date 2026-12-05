<script setup lang="ts">
import { useWorkspaceStore } from '~/stores/workspace'

const workspace = useWorkspaceStore()
const route = useRoute()

async function handleLogout() {
  await workspace.logout()
  await navigateTo('/login')
}
</script>

<template>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="topbar-left">
        <NuxtLink to="/" class="brand">
          <span class="brand-mark">₦</span>
          <span class="brand-name">LedgerLite</span>
        </NuxtLink>
        <span v-if="workspace.activeOrg" class="org-pill">
          {{ workspace.activeOrg.defaultCity }} · {{ workspace.activeOrg.rcNumber }}
        </span>
      </div>

      <div class="topbar-right">
        <OrgSwitcher v-if="route.path !== '/login' && workspace.user" />
        <template v-if="workspace.user">
          <span class="user-email">{{ workspace.user.email }}</span>
          <button type="button" class="logout-btn" @click="handleLogout">Sign out</button>
        </template>
        <NuxtLink v-else-if="route.path !== '/login'" to="/login" class="login-link">
          Sign in
        </NuxtLink>
      </div>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  background-color: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  position: sticky;
  top: 0;
  z-index: 30;
}

.topbar-inner {
  max-width: 1360px;
  margin: 0 auto;
  padding: 12px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.topbar-left,
.topbar-right {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: #0f172a;
  font-weight: 700;
  font-size: 1.125rem;
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background-color: #065f46;
  color: #ffffff;
  font-size: 0.95rem;
}

.org-pill {
  background: #ecfdf5;
  color: #065f46;
  border: 1px solid #a7f3d0;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 600;
}

.user-email {
  font-size: 0.85rem;
  color: #475569;
}

.logout-btn {
  padding: 6px 12px;
  border-radius: 6px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #0f172a;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}

.logout-btn:hover {
  background: #f8fafc;
}

.login-link {
  text-decoration: none;
  font-size: 0.88rem;
  font-weight: 600;
  color: #065f46;
}
</style>
