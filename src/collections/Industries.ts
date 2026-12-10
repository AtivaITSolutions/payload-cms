import type { CollectionConfig, CollectionBeforeChangeHook, Field, Where } from 'payload'
import { revalidateFrontends } from '../hooks/revalidateFrontends'
import { slugify } from '../fields/slug'
import { seoField } from '../fields/seo'

/**
 * Industries we serve: template-driven landing pages, two levels deep.
 *
 *   Top-level industry      -> /industries/[slug]            (e.g. /industries/manufacturing)
 *   Sub-industry (optional) -> /industries/[parent]/[child]  (e.g. /industries/manufacturing/automotive)
 *
 * A sub-industry is just an industry whose `parent` points at a top-level one
 * (nesting is capped at two levels — see the `parent` filter). The full URL is
 * stored in `path` (computed, unique) so the frontend can fetch and prerender
 * every page unambiguously. The afterChange hook revalidates the frontend
 * instantly (tagged `industries` / `industries:<slug>`).
 *
 * Scaling is intentionally trivial: to publish a new industry an editor only
 * needs Title (+ optionally a parent). Every other field is optional and the
 * website fills premium, industry-specific default copy when they are blank
 * (see ativa-next/src/lib/industries.ts -> makeIndustry).
 */

/** Build the public URL path from the slug + (optional) parent. */
const setPath: CollectionBeforeChangeHook = async ({ data, req, originalDoc }) => {
  const slug = (data?.slug as string) || (originalDoc?.slug as string)
  if (!slug) return data

  const parent = data?.parent ?? originalDoc?.parent
  if (!parent) {
    data.path = slug
    return data
  }

  const parentId = typeof parent === 'object' && parent !== null ? (parent as { id: string | number }).id : parent
  try {
    const parentDoc = await req.payload.findByID({ collection: 'industries', id: parentId, depth: 0 })
    const parentSlug = (parentDoc?.slug as string) || ''
    data.path = parentSlug ? `${parentSlug}/${slug}` : slug
  } catch {
    data.path = slug
  }
  return data
}

/** Slug segment for this industry, auto-filled from the title. Unique only within its parent. */
const industrySlugField: Field = {
  name: 'slug',
  type: 'text',
  required: true,
  index: true,
  admin: {
    position: 'sidebar',
    description: 'URL segment for this industry. Leave blank to auto-generate from the title.',
  },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        if (typeof value === 'string' && value.length > 0) return slugify(value)
        const source = data?.title
        if (typeof source === 'string' && source.length > 0) return slugify(source)
        return value
      },
    ],
  },
}

export const Industries: CollectionConfig = {
  slug: 'industries',
  labels: { singular: 'Industry', plural: 'Industries' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'parent', 'path', 'order', '_status'],
    description:
      'Industries we serve. Add a Title to publish a top-level industry; set a Parent to make it a sub-industry. Everything else is optional and falls back to premium default copy on the website.',
  },
  defaultSort: 'order',
  access: {
    read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
  },
  versions: { drafts: true },
  hooks: {
    beforeChange: [setPath],
    afterChange: [revalidateFrontends],
  },
  fields: [
    { name: 'title', type: 'text', required: true, admin: { description: 'e.g. "Manufacturing" or "Automotive".' } },
    industrySlugField,
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'industries',
      admin: {
        position: 'sidebar',
        description: 'Leave blank for a top-level industry. Set it to make this a sub-industry (two levels max).',
      },
      // Only top-level industries (no parent of their own) can be parents, and an
      // industry can never be its own parent — keeps the tree exactly two deep.
      filterOptions: ({ id }): Where => {
        const where: Where = { parent: { exists: false } }
        if (id) where.id = { not_equals: id }
        return where
      },
    },
    {
      name: 'path',
      type: 'text',
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Full URL path (auto-computed). Top-level: "slug". Sub-industry: "parent/slug".',
      },
    },
    {
      name: 'icon',
      type: 'text',
      admin: { description: 'Phosphor icon name the frontend renders on cards (e.g. "Factory", "HeartStraight", "ShoppingCart").' },
    },
    { name: 'summary', type: 'textarea', admin: { description: 'Short line for the directory cards/grid.' } },
    {
      name: 'heroImage',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Optional hero image. Falls back to a themed default.' },
    },
    {
      name: 'tagline',
      type: 'textarea',
      admin: { description: 'One-line hero statement. Optional — an industry-specific default is used if blank.' },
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
      name: 'challenges',
      label: 'Challenges we solve',
      type: 'array',
      admin: { description: 'Industry pain points we address. Optional — blank = sensible defaults.' },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'desc', type: 'textarea', required: true },
      ],
    },
    {
      name: 'capabilities',
      label: 'What we deliver',
      type: 'array',
      admin: { description: 'Services / solutions for this industry. Optional — blank = default list.' },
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
      admin: { description: 'Optional. Blank = default industry FAQs.' },
      fields: [
        { name: 'question', type: 'text', required: true },
        { name: 'answer', type: 'textarea', required: true },
      ],
    },
    {
      name: 'relatedServices',
      label: 'Related services',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
      admin: { description: 'Optional. Services to cross-link from this industry page.' },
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
