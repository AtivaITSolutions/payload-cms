/**
 * Seed the `locations` collection with a starter set of cities, so editors have
 * live examples to edit/remove in the admin (matching the frontend's bundled
 * sample fallback in ativa-next/src/lib/locations.ts).
 *
 * Only City + State + State code + Title are set — every other field is left
 * blank on purpose, so the website fills premium, city-specific default copy.
 * Add more locations here, or (better) straight from the admin UI.
 *
 * Run from the my-cms folder (after the collection migration has been applied):
 *   pnpm payload run src/scripts/seed-locations.ts
 *
 * Idempotent: skips any location whose slug already exists.
 */
import { getPayload } from 'payload'
import config from '@payload-config'

const slugify = (val: string): string =>
  val.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_]+/g, '-').replace(/-+/g, '-').replace(/^-+|-+$/g, '')

type Seed = { city: string; state: string; stateCode: string; areas: string[] }

const SERVICE = 'Local SEO'

const SEED: Seed[] = [
  { city: 'Los Angeles', state: 'California', stateCode: 'CA', areas: ['Downtown LA', 'Santa Monica', 'Pasadena', 'Long Beach', 'Burbank', 'Glendale'] },
  { city: 'San Francisco', state: 'California', stateCode: 'CA', areas: ['SoMa', 'Mission District', 'Financial District', 'Oakland', 'Berkeley'] },
  { city: 'San Diego', state: 'California', stateCode: 'CA', areas: ['Gaslamp Quarter', 'La Jolla', 'Chula Vista', 'Carlsbad', 'Oceanside'] },
  { city: 'San Jose', state: 'California', stateCode: 'CA', areas: ['Downtown San Jose', 'Santa Clara', 'Sunnyvale', 'Milpitas', 'Cupertino'] },
  { city: 'Houston', state: 'Texas', stateCode: 'TX', areas: ['Downtown Houston', 'The Heights', 'Sugar Land', 'Katy', 'Pasadena'] },
  { city: 'Dallas', state: 'Texas', stateCode: 'TX', areas: ['Downtown Dallas', 'Uptown', 'Plano', 'Irving', 'Arlington'] },
  { city: 'Austin', state: 'Texas', stateCode: 'TX', areas: ['Downtown Austin', 'South Congress', 'Round Rock', 'Cedar Park', 'Pflugerville'] },
  { city: 'Miami', state: 'Florida', stateCode: 'FL', areas: ['Downtown Miami', 'Brickell', 'Miami Beach', 'Coral Gables', 'Doral'] },
  { city: 'Orlando', state: 'Florida', stateCode: 'FL', areas: ['Downtown Orlando', 'Winter Park', 'Lake Nona', 'Kissimmee', 'Sanford'] },
  { city: 'Tampa', state: 'Florida', stateCode: 'FL', areas: ['Downtown Tampa', 'Ybor City', 'St. Petersburg', 'Clearwater', 'Brandon'] },
  { city: 'New York', state: 'New York', stateCode: 'NY', areas: ['Manhattan', 'Brooklyn', 'Queens', 'The Bronx', 'Staten Island'] },
  { city: 'Buffalo', state: 'New York', stateCode: 'NY', areas: ['Downtown Buffalo', 'Amherst', 'Cheektowaga', 'Tonawanda', 'Williamsville'] },
]

const payload = await getPayload({ config })

let created = 0
let skipped = 0
let order = 0

for (const s of SEED) {
  const slug = slugify(`${s.city}-${s.stateCode}`)
  const existing = await payload.find({
    collection: 'locations',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
  })

  if (existing.docs.length > 0) {
    skipped++
    console.log(`  skip  ${slug} (already exists)`)
    order++
    continue
  }

  await payload.create({
    collection: 'locations',
    data: {
      city: s.city,
      state: s.state,
      stateCode: s.stateCode,
      service: SERVICE,
      title: `${SERVICE} Services in ${s.city}`,
      slug,
      areasServed: s.areas.map((name) => ({ name })),
      order: order++,
      _status: 'published',
    },
  })
  created++
  console.log(`  create ${slug}`)
}

console.log(`\nDone. Created ${created}, skipped ${skipped}.`)
process.exit(0)
