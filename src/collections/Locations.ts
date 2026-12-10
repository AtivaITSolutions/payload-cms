import type { CollectionConfig, Field } from 'payload'
import { revalidateFrontends } from '../hooks/revalidateFrontends'
import { slugify } from '../fields/slug'
import { seoField } from '../fields/seo'

/**
 * Service-aware slug for the single `/locations/[slug]` route. Local SEO pages
 * stay clean (`los-angeles-ca`); other services are namespaced
 * (`ppc-los-angeles-ca`), so one city can host several service pages without
 * collisions and without ever restructuring the route. Mirrors
 * ativa-next/src/lib/locations.ts -> defaultLocationSlug. Editable: set a slug
 * manually to override.
 */
const locationSlugField: Field = {
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  admin: {
    position: 'sidebar',
    description: 'URL path under /locations. Leave blank to auto-build from city, state code and service.',
  },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        if (typeof value === 'string' && value.length > 0) return slugify(value)
        const city = data?.city as string | undefined
        if (!city) return value
        const region = (data?.stateCode as string) || (data?.state as string) || ''
        const service = (data?.service as string) || 'Local SEO'
        const base = slugify(`${city}-${region}`)
        return service === 'Local SEO' ? base : `${slugify(service)}-${base}`
      },
    ],
  },
}

/**
 * Location landing pages: one page per "service in a city", e.g.
 * "Local SEO Services in Los Angeles". The frontend (/locations and
 * /locations/[slug]) renders these with a premium template.
 *
 * Scaling is intentionally trivial: to add a new location page an editor only
 * needs to fill City + State + Title and publish. Every other field is optional
 * and the frontend fills premium, city-specific default copy when they are
 * blank (see ativa-next/src/lib/locations.ts -> makeLocation). To remove a
 * location, unpublish or delete the entry. The afterChange hook revalidates the
 * frontend instantly (tagged `locations` / `locations:<slug>`).
 */
export const Locations: CollectionConfig = {
  slug: 'locations',
  labels: { singular: 'Location', plural: 'Locations' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'city', 'state', 'service', 'order', '_status'],
    description:
      'Location landing pages (e.g. "Local SEO in Los Angeles"). Add City + State + Title to publish a new page — everything else is optional and falls back to premium default copy on the website.',
  },
  defaultSort: 'order',
  access: {
    // Public reads published locations; logged-in users also see drafts.
    read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
  },
  versions: { drafts: true },
  hooks: {
    afterChange: [revalidateFrontends],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'city',
          type: 'text',
          required: true,
          admin: { width: '50%', description: 'e.g. Los Angeles' },
        },
        {
          name: 'state',
          type: 'text',
          required: true,
          admin: { width: '50%', description: 'e.g. California' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'stateCode',
          label: 'State code',
          type: 'text',
          maxLength: 2,
          admin: { width: '50%', description: 'Two-letter code, e.g. CA. Used in URLs and labels.' },
        },
        {
          name: 'service',
          type: 'select',
          defaultValue: 'Local SEO',
          admin: { width: '50%', description: 'The service this location page is about.' },
          options: [
            'Local SEO',
            'National SEO',
            'eCommerce SEO',
            'Enterprise SEO',
            'Pay Per Click (PPC)',
            'Social Media Marketing',
            'Website Design & Development',
          ].map((v) => ({ label: v, value: v })),
        },
      ],
    },
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: { description: 'Page + browser title, e.g. "Local SEO Services in Los Angeles". Also the card title.' },
    },
    locationSlugField,
    {
      name: 'heroImage',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Optional hero image. Falls back to a themed default.' },
    },
    {
      name: 'tagline',
      type: 'textarea',
      admin: { description: 'One-line hero statement. Optional — a city-specific default is used if blank.' },
    },
    {
      name: 'overview',
      type: 'group',
      admin: { description: 'Optional. Leave blank to use default copy.' },
      fields: [
        { name: 'lead', type: 'textarea', admin: { description: 'Large lead sentence.' } },
        { name: 'body', type: 'textarea', admin: { description: 'Supporting paragraph.' } },
      ],
    },
    {
      name: 'areasServed',
      type: 'array',
      label: 'Areas served',
      admin: { description: 'Neighbourhoods / nearby areas shown on the page. Optional.' },
      fields: [{ name: 'name', type: 'text', required: true }],
    },
    {
      name: 'features',
      type: 'array',
      label: "What's included",
      admin: { description: 'Optional. Blank = a sensible default list for the chosen service.' },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'desc', type: 'textarea', required: true },
      ],
    },
    {
      name: 'stats',
      type: 'array',
      admin: { description: 'Optional. Blank = default stats. Value is free text, e.g. "150%", "3x", "4.8".' },
      fields: [
        { name: 'value', type: 'text', required: true },
        { name: 'label', type: 'text', required: true },
      ],
    },
    {
      name: 'faqs',
      label: 'FAQs',
      type: 'array',
      admin: { description: 'Optional. Blank = default city FAQs.' },
      fields: [
        { name: 'question', type: 'text', required: true },
        { name: 'answer', type: 'textarea', required: true },
      ],
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar', description: 'Lower numbers show first in the directory.' },
    },
    seoField,
  ],
}
