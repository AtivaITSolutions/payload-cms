/**
 * Seed the `seller-categories` collection with Ativa's marketplace seller
 * category pages (Amazon / Walmart managed services), so editors have live
 * examples to edit/remove in the admin and the website shows real content.
 *
 * Jewelry & Accessories and Electronics & Technology are seeded with full,
 * page-specific copy (adapted from the live site). The remaining categories are
 * seeded with only Title + icon + summary on purpose, so the website fills
 * premium, marketplace-specific default copy (see
 * ativa-next/src/lib/seller-categories.ts -> makeSellerCategory).
 *
 * Run from the my-cms folder (after migrations are applied):
 *   pnpm payload run src/scripts/seed-seller-categories.ts
 *
 * Idempotent: skips any category whose slug already exists.
 */
import { getPayload } from 'payload'
import config from '@payload-config'

const slugify = (val: string): string =>
  val.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_]+/g, '-').replace(/-+/g, '-').replace(/^-+|-+$/g, '')

type Bullet = { label: string }
type Seed = {
  title: string
  icon: string
  summary: string
  kicker?: string
  heroHeading?: string
  heroIntro?: string
  stats?: { value: string; label: string }[]
  services?: { title: string; desc: string; bullets?: Bullet[] }[]
  whyChoose?: { title: string; desc: string }[]
  process?: { title: string; desc: string }[]
  subcategories?: { name: string }[]
  keywords?: { term: string }[]
  cta?: { heading: string; body: string }
}

const names = (arr: string[]): { name: string }[] => arr.map((name) => ({ name }))
const terms = (arr: string[]): { term: string }[] => arr.map((term) => ({ term }))
const bullets = (arr: string[]): Bullet[] => arr.map((label) => ({ label }))

const SEED: Seed[] = [
  {
    title: 'Jewelry & Accessories',
    icon: 'Diamond',
    summary: 'Amazon & Walmart growth for fine jewelry, fashion jewelry and accessory brands.',
    kicker: 'Jewelry & Accessories Marketplace Experts',
    heroHeading: 'Grow Your Jewelry Brand on Amazon & Walmart',
    heroIntro:
      'We help diamond, gold, silver and fashion jewelry brands dominate marketplace search with listing optimization, high-ROI PPC, and full account management built for the jewelry category.',
    stats: [
      { value: '180+', label: 'Jewelry Brands Served' },
      { value: '4.2x', label: 'Avg. ROAS on Jewelry Ads' },
      { value: '96%', label: 'Listing Ranking Improvement' },
      { value: '$3.5M+', label: 'Jewelry GMV Managed' },
    ],
    services: [
      {
        title: 'Jewelry Listing Optimization',
        desc: 'SEO-rich titles, bullet points and descriptions built around high-volume jewelry keywords, optimized for Amazon A9 and Walmart search with metal type, gemstone and occasion targeting.',
        bullets: bullets(['Title Optimization', 'Bullet Points', 'Backend Keywords', 'Material Tags']),
      },
      {
        title: 'Product Photography & A+ Content',
        desc: 'High-gloss lifestyle images and close-up detail shots, plus Amazon A+ and Walmart Enhanced Content that convey craftsmanship and gifting appeal.',
        bullets: bullets(['Lifestyle Shots', 'A+ Content', 'Infographics', '360 View']),
      },
      {
        title: 'Jewelry PPC Advertising',
        desc: 'Sponsored Products, Sponsored Brands and Display ads run by jewelry category experts, targeting occasion keywords like Valentine’s, Mother’s Day and Wedding season for seasonal spikes.',
        bullets: bullets(['Sponsored Ads', 'Seasonal Campaigns', 'ACoS Reduction']),
      },
      {
        title: 'Brand Registry & IP Protection',
        desc: 'Amazon Brand Registry enrollment, trademark setup and proactive counterfeit monitoring, with fast removal of hijackers and fake listings.',
        bullets: bullets(['Brand Registry', 'IP Protection', 'Hijacker Removal', 'Counterfeit Reports']),
      },
      {
        title: 'Gifting & Seasonal Strategy',
        desc: 'Seasonal roadmaps for the moments that drive jewelry sales, from Valentine’s Day and Mother’s Day to Diwali, Christmas and Wedding season.',
        bullets: bullets(['Seasonal Roadmap', 'Gift Keywords', 'Bundle Strategy']),
      },
      {
        title: 'Reviews & Trust Building',
        desc: 'Amazon Vine enrollment, review automation and negative feedback resolution to protect your star rating and brand reputation.',
        bullets: bullets(['Vine Program', 'Review Automation', 'Q&A Management']),
      },
    ],
    whyChoose: [
      { title: 'Jewelry Category Specialists', desc: 'Deep expertise across fine jewelry, fashion accessories and the gifting mindset that drives the category.' },
      { title: 'Seasonal Campaign Experts', desc: 'We ramp advertising for Valentine’s, Mother’s Day, Diwali and Christmas so you capture every seasonal spike.' },
      { title: 'IP & Brand Protection', desc: 'Around-the-clock monitoring for counterfeit listings and hijackers that threaten premium jewelry brands.' },
      { title: 'Transparent Weekly Reports', desc: 'Sales, ROAS, ranking and review count in one clear weekly dashboard, explained by a real account manager.' },
    ],
    process: [
      { title: 'Free Account Audit', desc: 'We review your listings, ads, competitor rankings and pricing to find where jewelry revenue is leaking.' },
      { title: 'Strategy & Onboarding', desc: 'A custom roadmap built around your niche, catalog size and seasonal calendar.' },
      { title: 'Listing & Content Setup', desc: 'Optimized listings, A+ content and jewelry imagery go live within 10 to 14 business days.' },
      { title: 'PPC Launch & Optimize', desc: 'Campaigns go live with daily monitoring and weekly refinement of bids, keywords and budgets.' },
      { title: 'Monthly Reviews & Growth', desc: 'A performance report plus a monthly strategy call with your dedicated account manager.' },
    ],
    subcategories: names([
      'Gold Jewelry', 'Silver Jewelry', 'Rings & Bands', 'Necklaces & Chains', 'Earrings',
      'Diamond & Gemstone', 'Fashion Jewelry', 'Watches', 'Handbags & Wallets', 'Sunglasses',
      'Scarves & Wraps', 'Hair Accessories',
    ]),
    keywords: terms([
      'gold jewelry', 'silver earrings', 'fashion accessories', 'sterling silver rings',
      'jewelry gifts for women', 'bridal jewelry set', 'rose gold bracelet', 'boho jewelry set',
      'anklet silver', 'walmart jewelry', 'pearl earrings', 'nose ring stud',
    ]),
    cta: {
      heading: 'Ready to Make Your Jewelry Brand Shine?',
      body: 'Get a free marketplace audit showing exactly where competitors outrank you in jewelry, and the plan to fix it.',
    },
  },
  {
    title: 'Electronics & Technology',
    icon: 'DeviceMobile',
    summary: 'Spec-precise listings, compliance and PPC for gadget and tech accessory brands.',
    kicker: 'Electronics & Technology Marketplace Experts',
    heroHeading: 'Outrank Every Competitor, Outsell Every Quarter',
    heroIntro:
      'We help gadget, smart device and tech accessory brands dominate Amazon and Walmart search with technically precise listings, high-ROI PPC and full-service account management.',
    stats: [
      { value: '190+', label: 'Tech Brands Managed' },
      { value: '3.9x', label: 'Avg. ROAS on Tech Ads' },
      { value: 'Top 5', label: 'Search Rankings Delivered' },
      { value: '$6M+', label: 'Tech GMV Managed' },
    ],
    services: [
      {
        title: 'Tech Product Listing Optimization',
        desc: 'Spec-accurate, keyword-rich titles and bullets in the technical language buyers use, covering compatibility, connectivity, battery specs, certifications and use-case targeting.',
        bullets: bullets(['Spec-First Copy', 'Compatibility Tags', 'Backend Keywords']),
      },
      {
        title: 'Tech Visual Content & A+ Pages',
        desc: 'Technical photography, feature infographics, comparison charts and Amazon A+ / Walmart Enhanced Content that communicate specs visually and lift add-to-cart on high-ticket items.',
        bullets: bullets(['Feature Graphics', 'Comparison Charts', 'A+ Content']),
      },
      {
        title: 'Electronics PPC & DSP Advertising',
        desc: 'Sponsored Products, Sponsored Brands and Amazon DSP campaigns across the funnel, managed to ACoS, TACoS and new-to-brand metrics.',
        bullets: bullets(['DSP Campaigns', 'TACoS Tracking', 'High-Intent KW']),
      },
      {
        title: 'FCC & CE Compliance Management',
        desc: 'We manage FCC ID documentation, CE marking, RoHS compliance and UL certification, and handle listing reinstatement after suppression.',
        bullets: bullets(['FCC Compliance', 'CE Marking', 'RoHS Docs']),
      },
      {
        title: 'Brand Registry & Storefront',
        desc: 'Amazon Brand Registry enrollment, a branded tech storefront, and IP enforcement against counterfeit sellers, unauthorized resellers and price undercutters.',
        bullets: bullets(['Brand Registry', 'IP Protection', 'Storefront Design']),
      },
      {
        title: 'Reviews & Tech Buyer Trust',
        desc: 'Amazon Vine, automated follow-up campaigns and Q&A management to build review volume and rating with hyper-rational tech buyers.',
        bullets: bullets(['Vine Program', 'Review Velocity', 'Q&A Mgmt']),
      },
    ],
    whyChoose: [
      { title: 'Tech Category Specialists', desc: 'We understand specs, buyer intent and compliance, not a generalist marketing playbook.' },
      { title: 'Zero Compliance Risk', desc: 'FCC, CE, RoHS and Amazon electronics policy managed proactively so one missing document never suppresses your catalog.' },
      { title: 'TACoS-Focused PPC', desc: 'We track Total ACoS, not just advertising ACoS, so spend reflects true profitability.' },
      { title: 'Multi-Platform Reach', desc: 'Amazon plus Best Buy, Newegg and Walmart managed from one team and one strategy.' },
    ],
    process: [
      { title: 'Free Tech Brand Audit', desc: 'We review listings, compliance documents, ad performance, competitor rankings and pricing.' },
      { title: 'Compliance Documentation', desc: 'FCC, CE, RoHS and Amazon electronics policy review, with every certification verified before listings go live.' },
      { title: 'Listings & Content Live', desc: 'Spec-precise listings, comparison A+ content and technical imagery published within 10 to 14 business days.' },
      { title: 'PPC & DSP Launch', desc: 'Sponsored Products, Brands, Display and DSP campaigns go live with daily monitoring.' },
      { title: 'Monthly Performance Review', desc: 'Sales, ROAS, TACoS, rankings and compliance status plus next month’s scaling strategy in one report.' },
    ],
    subcategories: names([
      'Smartphones & Cases', 'Wireless Earbuds', 'Laptops & Accessories', 'Smart Home Devices',
      'Cameras & Drones', 'Gaming Accessories', 'Power Banks & Charging', 'Smartwatches & Wearables',
      'Networking & WiFi', 'Speakers & Audio', 'Monitors & Displays',
    ]),
    keywords: terms([
      'best smartphones', 'wireless earbuds', 'smart gadgets', 'bluetooth earbuds amazon',
      'smart home devices', 'noise cancelling headphones', 'gaming mouse wireless', 'best tech gifts',
      'portable charger amazon', 'laptop stand adjustable', 'walmart electronics', 'usb c hub multiport',
      'smart plug wifi', 'drone with camera',
    ]),
    cta: {
      heading: 'Ready to Outrank & Outsell Your Competitors?',
      body: 'Get a free marketplace audit analyzing your tech listings, compliance status and ad performance to find the revenue you are missing.',
    },
  },
  {
    title: 'Health & Wellness',
    icon: 'Heartbeat',
    summary: 'Compliant marketplace management for supplements, wellness and personal health brands.',
  },
  {
    title: 'Beauty & Personal Care',
    icon: 'Sparkle',
    summary: 'Full-funnel Amazon & Walmart growth for beauty, skincare and personal care brands.',
  },
  {
    title: 'Home & Furniture',
    icon: 'HouseLine',
    summary: 'Listings, imagery and PPC that sell home, decor and furniture products at scale.',
  },
]

const payload = await getPayload({ config })

let created = 0
let skipped = 0
let order = 0

for (const item of SEED) {
  const slug = slugify(item.title)

  const existing = await payload.find({
    collection: 'seller-categories',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
  })

  if (existing.docs.length > 0) {
    skipped++
    order++
    console.log(`  skip   ${slug} (already exists)`)
    continue
  }

  await payload.create({
    collection: 'seller-categories',
    data: {
      ...item,
      slug,
      order: order++,
      _status: 'published',
    },
  })
  created++
  console.log(`  create ${slug}`)
}

console.log(`\nDone. Created ${created}, skipped ${skipped}.`)
process.exit(0)
