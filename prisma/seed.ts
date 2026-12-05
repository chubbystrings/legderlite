import { faker } from '@faker-js/faker'
import { InvoiceStatus, PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const NIGERIAN_CITIES = [
  'Lagos',
  'Abuja',
  'Port Harcourt',
  'Kano',
  'Ibadan',
  'Enugu',
  'Benin City',
  'Abeokuta',
]

const CATEGORIES = [
  'Logistics & Cold Storage',
  'Agro-Processing',
  'Healthcare Distribution',
  'Packaging & Print',
  'Renewable Energy',
  'Payment Operations',
  'Wholesale Retail',
  'Construction Materials',
]

const SERVICE_DESCRIPTIONS = [
  'Monthly haulage & dispatch retainer',
  'Bulk packaging cartons & labels',
  'Solar inverter maintenance & diagnostics',
  'Cold-room storage allocation',
  'Medical consumables restock batch',
  'Regional distributor fulfillment fee',
  'POS terminal settlement reconciliation',
  'Raw agro-commodity supply lot',
]

function computeTotals(items: Array<{ quantity: number; unitPriceKobo: number }>, discountKobo: number) {
  const subtotalKobo = items.reduce((sum, item) => sum + item.quantity * item.unitPriceKobo, 0)
  const clampedDiscount = Math.max(0, Math.min(discountKobo, subtotalKobo))
  const taxableKobo = subtotalKobo - clampedDiscount
  const vatKobo = Math.round(taxableKobo * 0.075)
  const totalKobo = taxableKobo + vatKobo
  return { subtotalKobo, discountKobo: clampedDiscount, vatKobo, totalKobo }
}

export async function runSeed(options?: {
  orgCount?: number
  customersPerOrg?: number
  invoicesCount?: number
  seedValue?: number
}) {
  faker.seed(options?.seedValue ?? 2026)

  const orgCount = options?.orgCount ?? 2
  const customersPerOrg = options?.customersPerOrg ?? 50
  const invoicesCount = options?.invoicesCount ?? 1500

  await prisma.payment.deleteMany()
  await prisma.invoiceLineItem.deleteMany()
  await prisma.invoice.deleteMany()
  await prisma.customer.deleteMany()
  await prisma.user.deleteMany()
  await prisma.organization.deleteMany()

  const passwordHash = await bcrypt.hash('LedgerLite2026!', 10)

  const orgSpecs = [
    {
      name: 'KoboCraft Ventures Ltd',
      rcNumber: 'RC-1849201',
      tinNumber: '21948810-0001',
      defaultCity: 'Lagos',
      vatRatePercent: 7.5,
      paymentTermsDays: 14,
    },
    {
      name: 'Arewa Harvest & Freight Ltd',
      rcNumber: 'RC-2094418',
      tinNumber: '24810922-0001',
      defaultCity: 'Abuja',
      vatRatePercent: 7.5,
      paymentTermsDays: 21,
    },
  ].slice(0, orgCount)

  const organizations = []
  for (const spec of orgSpecs) {
    const org = await prisma.organization.create({ data: spec })
    organizations.push(org)
  }

  await prisma.user.create({
    data: {
      email: 'demo@ledgerlite.ng',
      fullName: 'Chinedu Okafor',
      passwordHash,
      role: 'OWNER',
      organizationId: organizations[0].id,
    },
  })

  if (organizations[1]) {
    await prisma.user.create({
      data: {
        email: 'amina@ledgerlite.ng',
        fullName: 'Amina Bello',
        passwordHash,
        role: 'ADMIN',
        organizationId: organizations[1].id,
      },
    })
  }

  const customersByOrg = new Map<string, Array<{ id: string; organizationId: string; city: string; name: string }>>()

  for (const org of organizations) {
    const list: Array<{ id: string; organizationId: string; city: string; name: string }> = []
    for (let c = 0; c < customersPerOrg; c++) {
      const city = faker.helpers.arrayElement(NIGERIAN_CITIES)
      const companyName = `${faker.company.name().replace(/'/g, '')} ${faker.helpers.arrayElement(['Nig Ltd', 'Enterprises', 'Resources', 'Hub'])}`
      const phoneDigits = faker.string.numeric(8)
      const prefix = faker.helpers.arrayElement(['0803', '0805', '0809', '0701', '0813', '0902'])
      const customer = await prisma.customer.create({
        data: {
          organizationId: org.id,
          name: companyName,
          email: faker.internet.email({ firstName: `ops${c + 1}`, lastName: org.defaultCity.toLowerCase(), provider: 'ng-trade.example.com' }),
          phone: `${prefix}${phoneDigits}`,
          city,
          category: faker.helpers.arrayElement(CATEGORIES),
          taxId: `TIN-${faker.string.numeric(8)}-0001`,
        },
      })
      list.push(customer)
    }
    customersByOrg.set(org.id, list)
  }

  const now = new Date('2026-11-28T09:00:00.000Z')
  const eighteenMonthsMs = 548 * 86_400_000
  const startMs = now.getTime() - eighteenMonthsMs

  const statusesPool: InvoiceStatus[] = [
    InvoiceStatus.PAID,
    InvoiceStatus.PAID,
    InvoiceStatus.PARTIALLY_PAID,
    InvoiceStatus.SENT,
    InvoiceStatus.OVERDUE,
    InvoiceStatus.DRAFT,
  ]

  for (let i = 0; i < invoicesCount; i++) {
    const org = organizations[i % organizations.length]
    const orgCustomers = customersByOrg.get(org.id) ?? []
    const customer = orgCustomers[i % orgCustomers.length]

    const offsetMs = Math.floor(faker.number.float({ min: 0, max: 1 }) * eighteenMonthsMs)
    const issuedDate = new Date(startMs + offsetMs)
    const dueDate = new Date(issuedDate.getTime() + org.paymentTermsDays * 86_400_000)

    const lineCount = faker.number.int({ min: 1, max: 4 })
    const rawItems: Array<{ description: string; quantity: number; unitPriceKobo: number; lineTotalKobo: number }> = []
    for (let l = 0; l < lineCount; l++) {
      const quantity = faker.number.int({ min: 1, max: 12 })
      const unitNaira = faker.number.int({ min: 25, max: 650 }) * 1000
      const unitPriceKobo = unitNaira * 100
      rawItems.push({
        description: faker.helpers.arrayElement(SERVICE_DESCRIPTIONS),
        quantity,
        unitPriceKobo,
        lineTotalKobo: quantity * unitPriceKobo,
      })
    }

    const subtotal = rawItems.reduce((sum, item) => sum + item.lineTotalKobo, 0)
    const applyDiscount = faker.number.int({ min: 1, max: 10 }) <= 3
    const discountKobo = applyDiscount ? Math.round((subtotal * faker.number.int({ min: 2, max: 10 })) / 100) : 0

    const totals = computeTotals(rawItems, discountKobo)
    let status = faker.helpers.arrayElement(statusesPool)

    if (status === InvoiceStatus.SENT && dueDate < now && faker.number.int({ min: 1, max: 10 }) <= 6) {
      status = InvoiceStatus.OVERDUE
    }

    let amountPaidKobo = 0
    if (status === InvoiceStatus.PAID) {
      amountPaidKobo = totals.totalKobo
    } else if (status === InvoiceStatus.PARTIALLY_PAID) {
      amountPaidKobo = Math.max(100_00, Math.round(totals.totalKobo * faker.number.float({ min: 0.2, max: 0.75 })))
    }

    const reference = `INV-${org.defaultCity.slice(0, 3).toUpperCase()}-${2025 + Math.floor(i / 800)}-${String(10000 + i)}`

    const invoice = await prisma.invoice.create({
      data: {
        organizationId: org.id,
        customerId: customer.id,
        reference,
        issuedDate,
        dueDate,
        status,
        subtotalKobo: totals.subtotalKobo,
        discountKobo: totals.discountKobo,
        vatKobo: totals.vatKobo,
        totalKobo: totals.totalKobo,
        amountPaidKobo,
        notes: faker.number.int({ min: 1, max: 4 }) === 1 ? 'Subject to 7.5% VAT and WHT reconciliation where applicable.' : null,
        lineItems: {
          create: rawItems,
        },
      },
    })

    if (amountPaidKobo > 0) {
      await prisma.payment.create({
        data: {
          organizationId: org.id,
          invoiceId: invoice.id,
          customerId: customer.id,
          amountKobo: amountPaidKobo,
          method: faker.helpers.arrayElement(['BANK_TRANSFER', 'NIP_INSTANT', 'POS_TERMINAL']),
          paidAt: new Date(issuedDate.getTime() + 3 * 86_400_000),
          reference: `PAY-${String(50000 + i)}`,
        },
      })
    }
  }
}

const isDirectRun = process.argv[1]?.includes('seed.ts') || process.argv[1]?.endsWith('seed.js')
if (isDirectRun) {
  runSeed()
    .then(async () => {
      console.log('Seed completed: 2 organizations, 100 customers, 1500 invoices.')
      await prisma.$disconnect()
    })
    .catch(async (err) => {
      console.error('Seed failed:', err)
      await prisma.$disconnect()
      process.exit(1)
    })
}
