import type { CollectionConfig, Field } from 'payload'
import { revalidateFrontends } from '../hooks/revalidateFrontends'
import { slugify } from '../fields/slug'
import { seoField } from '../fields/seo'

/**
 * Seller Categories: template-driven marketplace landing pages for e-commerce
 * sellers (Amazon / Walmart managed services), one page per category.
 *
 *   Category -> /seller-categories/[slug]   (e.g. /seller-categories/jewelry-accessories)
 *
 * Unlike Industries this is a FLAT list (no nesting) — the header/footer just
 * lists every category. The frontend renders a rich marketplace template:
 * hero + stats, services (with bullets), why-choose cards, a 5-step process,
 * subcategories, high-intent keyword chips, FAQs and a CTA.
 *
 * Scaling is intentionally trivial: to publish a new category an editor only
 * needs a Title (+ optionally an icon). Every other field is optional and the
 * website fills premium, marketplace-specific default copy when they are blank
 * (see ativa-next/src/lib/seller-categories.ts -> makeSellerCategory). The
 * afterChange hook revalidates the frontend instantly (tag `seller-categories`).
 */

/** Slug for this category, auto-filled from the title. */
const categorySlugField: Field = {
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  admin: {
    position: 'sidebar',
    description: 'URL segment, e.g. "jewelry-accessories". Leave blank to auto-generate from the title.',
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

export const SellerCategories: CollectionConfig = {
  slug: 'seller-categories',
  labels: { singular: 'Seller Category', plural: 'Seller Categories' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'order', '_status'],
    description:
      'Marketplace landing pages for e-commerce seller categories (Amazon / Walmart). Add a Title to publish a page; everything else is optional and falls back to premium default copy on the website.',
  },
  defaultSort: 'order',
  access: {
    read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
  },
  versions: { drafts: true },
  hooks: {
    afterChange: [revalidateFrontends],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hero',
          fields: [
            { name: 'title', type: 'text', required: true, admin: { description: 'e.g. "Jewelry & Accessories".' } },
            {
              name: 'icon',
              type: 'text',
              admin: {
                description:
                  'Phosphor icon name the frontend renders on cards/hero (e.g. "Diamond", "DeviceMobile", "Heartbeat", "Sparkle", "HouseLine").',
              },
            },
            { name: 'summary', type: 'textarea', admin: { description: 'Short line for the directory/footer cards.' } },
            {
              name: 'kicker',
              type: 'text',
              admin: { description: 'Small eyebrow label above the hero, e.g. "Jewelry & Accessories Marketplace Experts".' },
            },
            {
              name: 'heroHeading',
              type: 'text',
              admin: { description: 'Large hero statement, e.g. "Grow Your Jewelry Brand on Amazon & Walmart".' },
            },
            { name: 'heroIntro', type: 'textarea', admin: { description: 'Supporting hero paragraph.' } },
            {
              name: 'stats',
              type: 'array',
              admin: { description: 'Hero result stats. Optional — blank = default stats. Value is free text, e.g. "180+", "4.2x".' },
              fields: [
                { name: 'value', type: 'text', required: true },
                { name: 'label', type: 'text', required: true },
              ],
            },
          ],
        },
        {
          label: 'Content',
          fields: [
            {
              name: 'services',
              label: 'Services',
              type: 'array',
              admin: { description: 'What we deliver for this category. Optional — blank = default list.' },
              fields: [
                { name: 'title', type: 'text', required: true },
                { name: 'desc', type: 'textarea', required: true },
                {
                  name: 'bullets',
                  type: 'array',
                  admin: { description: 'Short feature chips under this service.' },
                  fields: [{ name: 'label', type: 'text', required: true }],
                },
              ],
            },
            {
              name: 'whyChoose',
              label: 'Why choose us',
              type: 'array',
              admin: { description: 'Reasons to pick Ativa for this category. Optional — blank = defaults.' },
              fields: [
                { name: 'title', type: 'text', required: true },
                { name: 'desc', type: 'textarea', required: true },
              ],
            },
            {
              name: 'process',
              label: 'How it works (steps)',
              type: 'array',
              admin: { description: 'Onboarding-to-growth steps. Optional — blank = default 5 steps.' },
              fields: [
                { name: 'title', type: 'text', required: true },
                { name: 'desc', type: 'textarea', required: true },
              ],
            },
            {
              name: 'subcategories',
              label: 'Subcategories we cover',
              type: 'array',
              admin: { description: 'Niches handled within this category. Optional — blank = defaults.' },
              fields: [{ name: 'name', type: 'text', required: true }],
            },
            {
              name: 'keywords',
              label: 'High-volume keywords',
              type: 'array',
              admin: { description: 'Keyword chips shown on the page. Optional — blank = defaults.' },
              fields: [{ name: 'term', type: 'text', required: true }],
            },
          ],
        },
        {
          label: 'CTA & FAQs',
          fields: [
            {
              name: 'cta',
              type: 'group',
              admin: { description: 'Closing call-to-action. Optional — blank = default copy.' },
              fields: [
                { name: 'heading', type: 'text', admin: { description: 'e.g. "Ready to Make Your Jewelry Brand Shine?"' } },
                { name: 'body', type: 'textarea' },
              ],
            },
            {
              name: 'faqs',
              label: 'FAQs',
              type: 'array',
              admin: { description: 'Optional. Blank = default category FAQs.' },
              fields: [
                { name: 'question', type: 'text', required: true },
                { name: 'answer', type: 'textarea', required: true },
              ],
            },
          ],
        },
      ],
    },
    categorySlugField,
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar', description: 'Lower numbers show first in the directory and footer.' },
    },
    seoField,
  ],
}
