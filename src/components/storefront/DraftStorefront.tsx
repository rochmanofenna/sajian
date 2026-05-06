// Renders an in-progress onboarding draft as a live storefront, for
// tenants that don't have a `tenants` row yet. Companion to
// StorefrontHome (which handles launched tenants + their preview-mode
// branch); together they cover both halves of the owner's preview
// experience.
//
// Why this exists: during onboarding the owner watches their /setup
// preview iframe to see the storefront fill in as they chat. Pre-fix,
// the iframe pointed at <slug>.sajian.app, which had no tenants row
// → root page.tsx fell through to MarketingHome → owner saw the
// Sajian landing page in their preview tab. This component is the
// "draft path" the iframe now hits when the preview cookie verifies
// + the slug matches the URL.
//
// Structure mirrors StorefrontHome's preview branch: synthetic
// PublicTenant from draft, SectionContext from draft, sections
// from draft.sections (or default scaffold when the draft has none
// yet), wrapped in PreviewModeBanner so the existing
// PreviewLiveReloadClient picks up postMessage('sajian:reload')
// debounced from setup/page.tsx — every chat turn that mutates
// the draft triggers a re-render with no extra wiring.

import type { TenantDraft } from '@/lib/onboarding/types';
import { draftToPublicTenant } from '@/lib/preview/draft-tenant';
import { defaultSections } from '@/lib/storefront/default-sections';
import { buildSectionContextFromDraft } from '@/lib/storefront/fetch';
import { StoreFooter } from './StoreFooter';
import { StorefrontRendererServer } from './StorefrontRenderer.server';
import { PreviewModeBanner } from './PreviewModeBanner';
import { DraftMenuPreview } from './DraftMenuPreview';

export function DraftStorefront(props: {
  draftOwnerId: string;
  slug: string;
  draft: TenantDraft;
}) {
  const tenant = draftToPublicTenant({
    draftOwnerId: props.draftOwnerId,
    slug: props.slug,
    draft: props.draft,
  });
  const ctx = buildSectionContextFromDraft(tenant, props.draft);
  // Always render a section scaffold — section components have
  // empty-state copy of their own (About has fallback paragraph,
  // FeaturedItems shows an empty grid, Hero shows the Lockup with
  // whatever name + logo are present). Each chat turn fills in
  // more without changing the page structure.
  const rawSections =
    props.draft.sections && props.draft.sections.length > 0
      ? props.draft.sections
      : defaultSections();

  // At-render-time variant promotion — Phase 1.1 + 1.3. Defaults
  // from defaultSections() pick safe variants (hero/gradient,
  // about/simple) that always render even when the draft has no
  // imagery. But once the draft has a hero photo, the cinematic
  // hero/fullscreen variant tells a much stronger story (cf.
  // Mindiology cover aesthetic — full-bleed photo, name + tagline
  // overlaid). Same for about: with_image gives the section visual
  // mass instead of centered prose surrounded by whitespace.
  //
  // Only promote in DraftStorefront — launched tenants in
  // StorefrontHome render whatever variant their owner explicitly
  // chose via chat. Auto-promoting there would silently rewrite
  // their site without consent.
  const promoted = rawSections.map((s) => {
    const sectionProps = (s.props ?? {}) as Record<string, unknown>;
    if (s.type === 'hero' && s.variant === 'gradient' && ctx.heroImageUrl) {
      return { ...s, variant: 'fullscreen' };
    }
    if (s.type === 'about' && s.variant === 'simple') {
      const aboutImage =
        (sectionProps.image_url as string | undefined) ?? ctx.heroImageUrl;
      if (aboutImage) {
        return { ...s, variant: 'with_image' };
      }
    }
    return s;
  });

  // Override every section's cta_href to scroll to the FULL menu
  // section rendered at the bottom of the page (DraftMenuPreview,
  // id="sj-full-menu"). Owners watching the preview iframe expect
  // "Lihat Menu" to surface ALL their menu items, not just the 4-item
  // FeaturedItems highlight. Anchoring to #sj-full-menu jumps to the
  // complete categorized listing without leaving the iframe.
  // Live-launch path is untouched — this component is never reached
  // for tenants with a real `tenants` row, and the live /menu route
  // takes over there with its own data path.
  const sections = promoted.map((s) => ({
    ...s,
    props: { ...(s.props ?? {}), cta_href: '#sj-full-menu' },
  }));

  return (
    <div
      className="flex flex-col flex-1 min-h-screen"
      style={{ background: ctx.colors.background, color: ctx.colors.dark }}
    >
      <PreviewModeBanner />
      <div className="flex-1">
        <StorefrontRendererServer sections={sections} ctx={ctx} tenantId={tenant.id} />
        {/* Full menu listing rendered inline — gives "Lihat Menu" CTA
            (anchored to #sj-full-menu via the section override above)
            something meaningful to scroll to. Hidden when the draft
            has no menu items yet; appears as soon as the first item
            extracts. */}
        <DraftMenuPreview draft={props.draft} ctx={ctx} />
      </div>
      <StoreFooter tenant={tenant} />
    </div>
  );
}
