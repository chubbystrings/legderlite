import { defineStore } from 'pinia'
import type { OrganizationDTO, SessionUserDTO } from '~/types/invoice'

export const useWorkspaceStore = defineStore('workspace', () => {
  const user = ref<SessionUserDTO | null>(null)
  const activeOrg = ref<OrganizationDTO | null>(null)
  const organizations = ref<OrganizationDTO[]>([])
  const loaded = ref(false)

  const businessName = computed(() => activeOrg.value?.name ?? 'KoboCraft Ventures Ltd')
  const rcNumber = computed(() => activeOrg.value?.rcNumber ?? 'RC-1849201')
  const tinNumber = computed(() => activeOrg.value?.tinNumber ?? '21948810-0001')
  const defaultCity = computed(() => activeOrg.value?.defaultCity ?? 'Lagos')
  const vatRatePercent = computed(() => activeOrg.value?.vatRatePercent ?? 7.5)
  const paymentTermsDays = computed(() => activeOrg.value?.paymentTermsDays ?? 14)

  async function fetchSession() {
    const requestFetch = useRequestFetch()
    try {
      const res = await requestFetch<{
        authenticated: boolean
        user: SessionUserDTO | null
        activeOrg: OrganizationDTO | null
      }>('/api/auth/me')
      user.value = res.user
      activeOrg.value = res.activeOrg
      loaded.value = true
      if (res.authenticated) {
        const orgsRes = await requestFetch<{ organizations: OrganizationDTO[] }>('/api/orgs')
        organizations.value = orgsRes.organizations
      } else {
        organizations.value = []
      }
    } catch {
      user.value = null
      activeOrg.value = null
      organizations.value = []
      loaded.value = true
    }
  }

  async function switchOrganization(organizationId: string) {
    const res = await $fetch<{ activeOrg: OrganizationDTO }>('/api/orgs/switch', {
      method: 'POST',
      body: { organizationId },
    })
    activeOrg.value = res.activeOrg
  }

  function updateLocalOrg(updated: OrganizationDTO) {
    activeOrg.value = updated
    organizations.value = organizations.value.map((o) => (o.id === updated.id ? updated : o))
  }

  async function logout() {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
    activeOrg.value = null
    organizations.value = []
  }

  return {
    user,
    activeOrg,
    organizations,
    loaded,
    businessName,
    rcNumber,
    tinNumber,
    defaultCity,
    vatRatePercent,
    paymentTermsDays,
    fetchSession,
    switchOrganization,
    updateLocalOrg,
    logout,
  }
})
