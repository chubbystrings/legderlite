import { getOptionalSession } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const session = await getOptionalSession(event)
  if (!session) {
    return {
      authenticated: false,
      user: null,
      activeOrg: null,
    }
  }

  return {
    authenticated: true,
    user: session.user,
    activeOrg: {
      id: session.activeOrg.id,
      name: session.activeOrg.name,
      rcNumber: session.activeOrg.rcNumber,
      tinNumber: session.activeOrg.tinNumber,
      defaultCity: session.activeOrg.defaultCity,
      vatRatePercent: session.activeOrg.vatRatePercent,
      paymentTermsDays: session.activeOrg.paymentTermsDays,
    },
  }
})
