/**
 * Seed the `industries` collection with the industries Ativa serves, so editors
 * have live examples to edit/remove in the admin (matching the frontend's
 * bundled sample fallback in ativa-next/src/lib/industries.ts).
 *
 * Only Title (+ icon, summary, and an optional parent) are set — every other
 * field is left blank on purpose, so the website fills premium,
 * industry-specific default copy.
 *
 * Top-level industries are created first, then sub-industries reference their
 * parent by id. Run from the my-cms folder (after migrations are applied):
 *   pnpm payload run src/scripts/seed-industries.ts
 *
 * Idempotent: skips any industry whose computed path already exists.
 */
import { getPayload } from 'payload'
import config from '@payload-config'

const slugify = (val: string): string =>
  val.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_]+/g, '-').replace(/-+/g, '-').replace(/^-+|-+$/g, '')

type Seed = {
  title: string
  icon: string
  summary: string
  /** Optional slug of the parent industry (makes this a sub-industry). */
  parent?: string
  children?: Omit<Seed, 'children'>[]
}

const SEED: Seed[] = [
  {
    title: 'Information Technology',
    icon: 'Cpu',
    summary: 'SEO and growth for software, SaaS and IT service companies.',
    children: [
      { title: 'SaaS & Software', icon: 'Code', summary: 'Demand generation and SEO for SaaS and software products.' },
      { title: 'IT Services & Consulting', icon: 'Headset', summary: 'Lead generation for MSPs, IT consultancies and system integrators.' },
    ],
  },
  {
    title: 'Industrial Automation',
    icon: 'Robot',
    summary: 'Digital marketing for automation, robotics and control systems.',
  },
  {
    title: 'Healthcare, Pharma & Wellness',
    icon: 'Heartbeat',
    summary: 'HIPAA-aware marketing for clinics, pharma and wellness brands.',
  },
  {
    title: 'Real Estate & Infrastructure',
    icon: 'Buildings',
    summary: 'Lead generation for developers, agents and infrastructure firms.',
  },
  {
    title: 'Manufacturing',
    icon: 'Factory',
    summary: 'B2B marketing for manufacturers, OEMs and industrial suppliers.',
    children: [
      { title: 'Automotive', icon: 'Car', summary: 'Marketing for automotive manufacturers, parts and suppliers.' },
      { title: 'Electronics', icon: 'Circuitry', summary: 'Growth for electronics and component manufacturers.' },
    ],
  },
  {
    title: 'Food & Beverages',
    icon: 'ForkKnife',
    summary: 'Branding and SEO for food, beverage and hospitality brands.',
  },
  {
    title: 'Finance & Accounting',
    icon: 'Bank',
    summary: 'Compliant marketing for fintech, accounting and advisory firms.',
  },
  {
    title: 'Education',
    icon: 'GraduationCap',
    summary: 'Enrolment-driven marketing for schools, edtech and training.',
  },
  {
    title: 'Event Management',
    icon: 'Confetti',
    summary: 'Promotion and ticketing growth for events and venues.',
  },
  {
    title: 'E-Commerce',
    icon: 'ShoppingCart',
    summary: 'Revenue-focused SEO, PPC and CRO for online stores.',
    children: [
      { title: 'D2C Brands', icon: 'Storefront', summary: 'Full-funnel growth for direct-to-consumer brands.' },
      { title: 'Marketplaces', icon: 'Handbag', summary: 'Visibility and sales for marketplace sellers.' },
    ],
  },
]

const payload = await getPayload({ config })

let created = 0
let skipped = 0
let order = 0

async function upsert(title: string, icon: string, summary: string, parentId?: string | number, parentSlug?: string) {
  const slug = slugify(title)
  const path = parentSlug ? `${parentSlug}/${slug}` : slug

  const existing = await payload.find({
    collection: 'industries',
    where: { path: { equals: path } },
    limit: 1,
    depth: 0,
  })

  if (existing.docs.length > 0) {
    skipped++
    console.log(`  skip   ${path} (already exists)`)
    order++
    return existing.docs[0].id
  }

  const doc = await payload.create({
    collection: 'industries',
    data: {
      title,
      slug,
      icon,
      summary,
      ...(parentId ? { parent: typeof parentId === 'string' ? Number(parentId) : parentId } : {}),
      order: order++,
      _status: 'published',
    },
  })
  created++
  console.log(`  create ${path}`)
  return doc.id
}

for (const top of SEED) {
  const parentId = await upsert(top.title, top.icon, top.summary)
  const parentSlug = slugify(top.title)
  for (const child of top.children ?? []) {
    await upsert(child.title, child.icon, child.summary, parentId, parentSlug)
  }
}

console.log(`\nDone. Created ${created}, skipped ${skipped}.`)
process.exit(0)
