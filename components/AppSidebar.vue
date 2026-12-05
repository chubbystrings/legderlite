<script setup lang="ts">
import { useWorkspaceStore } from '~/stores/workspace'

const workspace = useWorkspaceStore()
const route = useRoute()

const navItems = [
  { label: 'Overview', to: '/' },
  { label: 'Invoices', to: '/invoices' },
  { label: 'New Invoice', to: '/invoices/new' },
  { label: 'Revenue Reports', to: '/reports' },
  { label: 'Settings', to: '/settings' },
]

function isActive(target: string): boolean {
  if (target === '/') return route.path === '/'
  if (target === '/invoices') return route.path === '/invoices' || (/^\/invoices\/[^/]+$/.test(route.path) && route.path !== '/invoices/new')
  return route.path.startsWith(target)
}
</script>

<template>
  <aside class="sidebar" aria-label="Workspace sidebar">
    <div class="sidebar-card">
      <div class="sidebar-org-label">Active Workspace</div>
      <div class="sidebar-org-name">{{ workspace.businessName }}</div>
      <div class="sidebar-org-meta">TIN: {{ workspace.tinNumber }}</div>
    </div>

    <nav class="sidebar-nav">
      <NuxtLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        :class="['sidebar-link', { active: isActive(item.to) }]"
      >
        {{ item.label }}
      </NuxtLink>
    </nav>
  </aside>
</template>

<style scoped>
.sidebar {
  width: 230px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.sidebar-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 14px;
}

.sidebar-org-label {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #64748b;
  font-weight: 700;
  margin-bottom: 4px;
}

.sidebar-org-name {
  font-size: 0.95rem;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 2px;
}

.sidebar-org-meta {
  font-size: 0.78rem;
  color: #64748b;
}

.sidebar-nav {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sidebar-link {
  text-decoration: none;
  color: #334155;
  font-size: 0.9rem;
  font-weight: 500;
  padding: 9px 12px;
  border-radius: 7px;
}

.sidebar-link:hover {
  background: #f8fafc;
}

.sidebar-link.active {
  background: #ecfdf5;
  color: #065f46;
  font-weight: 700;
}

@media (max-width: 860px) {
  .sidebar {
    width: 100%;
  }

  .sidebar-nav {
    flex-direction: row;
    flex-wrap: wrap;
  }
}
</style>
