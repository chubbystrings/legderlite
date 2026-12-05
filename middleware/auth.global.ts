export default defineNuxtRouteMiddleware(async (to) => {
  if (to.path === '/login') {
    return
  }

  const workspace = useWorkspaceStore()
  const requestFetch = useRequestFetch()

  try {
    const res = await requestFetch<{ authenticated: boolean }>('/api/auth/me')
    if (!res.authenticated) {
      return navigateTo({
        path: '/login',
        query: { redirect: to.fullPath },
      })
    }
    if (!workspace.loaded || !workspace.user) {
      await workspace.fetchSession()
    }
  } catch {
    return navigateTo({
      path: '/login',
      query: { redirect: to.fullPath },
    })
  }
})
