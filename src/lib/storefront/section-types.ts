// Shared types for storefront sections. Kept separate from
// src/lib/onboarding/types so storefront code doesn't drag onboarding state
// into its bundle.

import type { SectionType, StorefrontSection, TenantColors } from '@/lib/onboarding/types';

export type { SectionType, StorefrontSection } from '@/lib/onboarding/types';

// Runtime catalog of variants each section supports. The onboarding chat
// route serializes this into Claude's system prompt so the AI only ever
// picks variants that actually render.
//
// Phase 2 changes (PR-A):
//   • hero — DELETE gradient + minimal + video (gradient was the "flat
//     green block" case; minimal was low-personality; video was dead
//     code). ADD wordmark-overlay + photo-collage + editorial-quote.
//   • about — ADD founder-portrait + interior-shot (source from
//     ctx.teamImageUrl + ctx.interiorImageUrl).
//   • featured_items — REPLACE horizontal with horizontal-carousel
//     (rebuilt scroll-snap carousel) + ADD category-tiles.
export const SECTION_VARIANTS: Record<SectionType, readonly string[]> = {
  hero: ['split', 'fullscreen', 'editorial', 'wordmark-overlay', 'photo-collage', 'editorial-quote'],
  about: ['simple', 'with_image', 'story', 'founder-portrait', 'interior-shot'],
  featured_items: ['category-tiles', 'horizontal-carousel', 'grid', 'spotlight'],
  gallery: ['grid', 'carousel', 'featured'],
  promo: ['banner', 'card', 'countdown', 'floating'],
  contact: ['simple', 'with_map'],
  testimonials: ['cards', 'quotes', 'grid'],
  social: ['icons', 'feed'],
  location: ['map'],
  announcement: ['bar', 'modal'],
  canvas: ['freeform'],
  custom: ['codegen'],
};

// Props every section receives in addition to its own `props` bag. These
// come from the tenant record so section components never have to re-fetch.
export interface SectionContext {
  name: string;
  tagline?: string | null;
  logoUrl?: string | null;
  heroImageUrl?: string | null;
  // Phase 2 image fields — source for founder-portrait + interior-shot
  // About variants. Null when owner hasn't uploaded.
  teamImageUrl?: string | null;
  interiorImageUrl?: string | null;
  // Phase 2 theme preset — bundles typography pairing + color deployment +
  // spacing rhythm + photo treatment. Variant components read this and
  // adjust rendering. Null falls back to 'editorial'. See
  // src/lib/storefront/theme-presets.ts for token tables.
  themePreset?: 'editorial' | 'minimalist' | 'playful' | null;
  colors: TenantColors;
  menuCategories: { name: string; items: Array<{ name: string; description?: string; price: number; image_url?: string | null }> }[];
  whatsapp?: string | null;
  address?: string | null;
}

// Shape passed to every registered section component. `P` is the section's
// own props bag (loosely typed on the wire as Record<string, unknown> but
// each section component narrows it to its own optional fields).
export interface SectionComponentProps<P = Record<string, unknown>> {
  section: StorefrontSection;
  ctx: SectionContext;
  props: P;
}
