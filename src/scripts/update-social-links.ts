/**
 * Update the Footer global's social media links.
 *
 * The footer social links are CMS data (Footer global -> "Social links"),
 * not hardcoded anywhere, so this script sets them via the Payload local API.
 *
 * Run from the my-cms folder:
 *   pnpm payload run src/scripts/update-social-links.ts
 *
 * It replaces the whole `social` array with the entries below and leaves
 * every other footer field untouched. Re-runnable (idempotent).
 */
import { getPayload } from 'payload'
import config from '@payload-config'

// Canonical public profile URLs. LinkedIn's ?viewAsMember=true is an
// admin-only view param, dropped here for a clean public link.
const SOCIAL: { platform: 'github' | 'facebook' | 'twitter' | 'linkedin' | 'instagram' | 'youtube'; url: string }[] = [
  { platform: 'facebook', url: 'https://www.facebook.com/ativabiz.net' },
  { platform: 'instagram', url: 'https://www.instagram.com/ativait_solutions' },
  { platform: 'youtube', url: 'https://www.youtube.com/@AtivaITSolutions' },
  { platform: 'linkedin', url: 'https://www.linkedin.com/company/ativa-it-solutions/' },
]

const payload = await getPayload({ config })

const updated = await payload.updateGlobal({
  slug: 'footer',
  data: { social: SOCIAL },
})

console.log('Footer social links updated:')
for (const s of updated.social ?? []) {
  console.log(`  ${s.platform}: ${s.url}`)
}
