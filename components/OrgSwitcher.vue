<script lang="ts">
import { defineComponent } from 'vue'
import { useWorkspaceStore } from '~/stores/workspace'

export default defineComponent({
  name: 'OrgSwitcher',
  data() {
    return {
      switching: false,
    }
  },
  computed: {
    workspace() {
      return useWorkspaceStore()
    },
    orgs() {
      return this.workspace.organizations
    },
    currentOrgId(): string {
      return this.workspace.activeOrg?.id ?? ''
    },
  },
  methods: {
    async onChangeOrg(event: Event) {
      const target = event.target as HTMLSelectElement
      const nextId = target.value
      if (!nextId || nextId === this.currentOrgId) return
      this.switching = true
      try {
        await this.workspace.switchOrganization(nextId)
        await refreshNuxtData()
      } finally {
        this.switching = false
      }
    },
  },
})
</script>

<template>
  <div class="org-switcher">
    <label for="org-select" class="sr-only">Active Organization</label>
    <select
      id="org-select"
      data-testid="org-switcher-select"
      class="org-select"
      :value="currentOrgId"
      :disabled="switching || orgs.length === 0"
      @change="onChangeOrg"
    >
      <option v-for="org in orgs" :key="org.id" :value="org.id">
        {{ org.name }} ({{ org.defaultCity }})
      </option>
    </select>
  </div>
</template>

<style scoped>
.org-select {
  padding: 6px 10px;
  border-radius: 7px;
  border: 1px solid #cbd5e1;
  background-color: #f8fafc;
  color: #0f172a;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
}
</style>
