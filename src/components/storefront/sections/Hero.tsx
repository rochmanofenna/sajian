// Hero section — Phase 2 variant catalog (PR-A).
//
// Variants: split, fullscreen (treatment: standard | cinematic),
// editorial, wordmark-overlay, photo-collage, editorial-quote.
//
// Phase 2 deletes:
//   • gradient (was the "flat green block" case — owner-flagged)
//   • minimal (plain, low-personality)
//   • video (dead code in catalog, never implemented)
//
// Existing tenants with stored gradient/minimal/video variant strings
// fall through the switch to the default branch which picks a sensible
// variant based on ctx. PR-D regenerates these tenants on the new
// pipeline so stored variants align with the catalog.
//
// Vertical rhythm follows docs/codegen-audit-2026-04-27.md (Layer 1.3):
//   py-16              — default
//   py-24 md:py-32     — fullscreen cinematic only
//
// Theme preset (ctx.themePreset → tokens) controls type pairing,
// display weight, eyebrow style, and field color. Variant components
// receive resolved tokens so they read consistent values without
// re-resolving per element.

import type { SectionComponentProps } from '@/lib/storefront/section-types';
import { ctaSizeClass, rowAlignClass, type Align, type CtaSize } from './cta';
import {
  tokensFor,
  fieldBackground,
  type ThemeTokens,
} from '@/lib/storefront/theme-presets';

type VAlign = 'top' | 'middle' | 'bottom';

interface HeroProps {
  cta_label?: string;
  cta_href?: string;
  cta_size?: CtaSize;
  cta_align?: Align;
  cta_vertical?: VAlign;
  cta_visible?: boolean;
  content_vertical?: VAlign;
  subhead?: string;
  // Editorial / fullscreen eyebrow text (small caps, tracking-widest).
  // Replaces the previous auto-generated "Est. YYYY · Sajian" which
  // leaked Sajian platform branding into customer storefronts and was
  // ignored when the tenant had its own register. Set per-tenant via
  // section props.
  eyebrow_text?: string;
  // fullscreen: 'standard' = bright photo + simple overlay; 'cinematic' =
  // larger overlay + bigger type, more atmosphere. Folds the previously-
  // proposed image-dominant variant into a property knob.
  treatment?: 'standard' | 'cinematic';
}

function ctaHidden(props: HeroProps): boolean {
  return props.cta_visible === false;
}

function vAlignClass(v?: VAlign): string {
  if (v === 'top') return 'justify-start';
  if (v === 'bottom') return 'justify-end';
  return 'justify-center';
}

// Theme-preset-aware display font + weight + scale.
//
// Font-family cascade order (preserves owner intent from the 017
// typography settings system):
//   1. --font-heading / --font-body — owner override via /admin
//      (set by layout.tsx when tenant.heading_font_family /
//      body_font_family is non-null)
//   2. --theme-display / --theme-body — current theme preset's font
//      (set by layout.tsx based on tenant.theme_preset)
//   3. --font-display / --font-sans — next/font defaults loaded in
//      layout (Fraunces / Plus Jakarta Sans)
//   4. system serif / sans — final fallback
//
// Without (1), the 017 typography override silently breaks for any
// tenant that ever set a heading or body font via /admin.
function displayStyle(tokens: ThemeTokens, scale: 'xl' | 'lg' | 'md' = 'lg'): React.CSSProperties {
  const weight =
    tokens.typography.display_weight === 'heavy'
      ? 800
      : tokens.typography.display_weight === 'light'
        ? 400
        : 600;
  return {
    fontFamily: 'var(--font-heading, var(--theme-display, var(--font-display, serif)))',
    fontWeight: weight,
    fontStyle: tokens.typography.display_weight === 'heavy' ? 'italic' : 'normal',
  };
}

function bodyStyle(): React.CSSProperties {
  return {
    fontFamily:
      'var(--font-body, var(--theme-body, var(--font-sans, system-ui, sans-serif)))',
  };
}

// Eyebrow text element. Small_caps (editorial / minimalist) uses the
// font-feature-settings 'smcp' on a sans face. color_chip (playful)
// renders as a colored pill background instead.
function Eyebrow({
  tokens,
  ctx,
  children,
}: {
  tokens: ThemeTokens;
  ctx: SectionComponentProps['ctx'];
  children: React.ReactNode;
}) {
  if (tokens.typography.eyebrow_style === 'color_chip') {
    return (
      <span
        className="inline-block px-3 py-1 rounded-full text-xs font-semibold tracking-wide"
        style={{
          background: ctx.colors.primary,
          color: ctx.colors.background,
        }}
      >
        {children}
      </span>
    );
  }
  return (
    <span
      className="text-xs uppercase tracking-[0.28em]"
      style={{
        color: ctx.colors.primary,
        fontFamily: 'var(--font-body, var(--theme-body, var(--font-sans, monospace)))',
        fontFeatureSettings: tokens.typography.eyebrow_style === 'small_caps' ? '"smcp"' : undefined,
      }}
    >
      {children}
    </span>
  );
}

// Logo + tenant name lockup, used by split / fullscreen variants. The
// stack-then-row break at 480px and the smaller font on narrow viewports
// match the existing Phase 1 lockup behavior.
function Lockup({
  ctx,
  tokens,
  align = 'center',
}: {
  ctx: SectionComponentProps['ctx'];
  tokens: ThemeTokens;
  align?: 'center' | 'left';
}) {
  const isCenter = align === 'center';
  return (
    <div
      className={`flex flex-col gap-2 min-[480px]:flex-row min-[480px]:items-center min-[480px]:gap-3 ${
        isCenter
          ? 'items-center text-center min-[480px]:justify-center'
          : 'items-start min-[480px]:justify-start'
      }`}
    >
      {ctx.logoUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={ctx.logoUrl}
          alt=""
          className="h-14 w-14 rounded-2xl object-cover ring-1 ring-white/30"
        />
      )}
      <span
        className="text-2xl min-[480px]:text-3xl tracking-tight"
        style={displayStyle(tokens)}
      >
        {ctx.name}
      </span>
    </div>
  );
}

export function Hero({ section, ctx, props }: SectionComponentProps<HeroProps>) {
  const tokens = tokensFor(ctx.themePreset);
  switch (section.variant) {
    case 'split':
      return <Split ctx={ctx} props={props} tokens={tokens} />;
    case 'fullscreen':
      return <Fullscreen ctx={ctx} props={props} tokens={tokens} />;
    case 'editorial':
      return <Editorial ctx={ctx} props={props} tokens={tokens} />;
    case 'wordmark-overlay':
      return <WordmarkOverlay ctx={ctx} props={props} tokens={tokens} />;
    case 'photo-collage':
      return <PhotoCollage ctx={ctx} props={props} tokens={tokens} />;
    case 'editorial-quote':
      return <EditorialQuote ctx={ctx} props={props} tokens={tokens} />;
    default:
      // Legacy / unknown variant. Fall back to a sensible choice based on
      // ctx. PR-C re-engineers AI to never emit unknown variants; until
      // then this protects existing tenants whose storefront_sections rows
      // still carry old strings (gradient, minimal, video).
      if (ctx.heroImageUrl) {
        return <Fullscreen ctx={ctx} props={{ ...props, treatment: 'standard' }} tokens={tokens} />;
      }
      if (ctx.logoUrl || ctx.tagline) {
        return <Editorial ctx={ctx} props={props} tokens={tokens} />;
      }
      return null;
  }
}

// ---------------------------------------------------------------------------
// SPLIT — 2-column desktop with hero image right
// ---------------------------------------------------------------------------
function Split({
  ctx,
  props,
  tokens,
}: {
  ctx: SectionComponentProps['ctx'];
  props: HeroProps;
  tokens: ThemeTokens;
}) {
  const { primary } = ctx.colors;
  return (
    <section
      className="px-6 py-16"
      style={{ background: fieldBackground(tokens, ctx.colors), color: primary }}
    >
      <div className="max-w-4xl mx-auto grid gap-6 md:grid-cols-2 items-center">
        <div className="space-y-4" style={bodyStyle()}>
          <Lockup ctx={ctx} tokens={tokens} align="left" />
          {ctx.tagline && <p className="text-base opacity-80">{ctx.tagline}</p>}
          {props.subhead && <p className="text-sm opacity-60">{props.subhead}</p>}
          {!ctaHidden(props) && (
            <div className={`flex ${rowAlignClass(props.cta_align ?? 'left')}`}>
              <a
                href={props.cta_href ?? '/menu'}
                className={`inline-block rounded-full font-medium text-white ${ctaSizeClass(props.cta_size)}`}
                style={{ background: primary }}
              >
                {props.cta_label ?? 'Lihat Menu →'}
              </a>
            </div>
          )}
        </div>
        <div
          className="aspect-[4/3] rounded-3xl overflow-hidden"
          style={{ background: `${primary}18` }}
        >
          {ctx.heroImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={ctx.heroImageUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center opacity-40 text-sm">
              Foto hero muncul di sini
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// FULLSCREEN — full-bleed hero image with overlay text. `treatment`
// modulates between standard (clearer photo, simpler overlay) and
// cinematic (heavier overlay, larger type, more atmosphere). Folds the
// previously-proposed `image-dominant` variant.
// ---------------------------------------------------------------------------
function Fullscreen({
  ctx,
  props,
  tokens,
}: {
  ctx: SectionComponentProps['ctx'];
  props: HeroProps;
  tokens: ThemeTokens;
}) {
  const { primary, background, dark } = ctx.colors;
  const cinematic = props.treatment === 'cinematic';
  const ctaBottom = props.cta_vertical === 'bottom';
  const ctaTop = props.cta_vertical === 'top';
  const contentV = props.content_vertical ?? 'middle';
  // Bottom-corner positioning fires when content sits at the bottom AND
  // the alignment is left/right (not center). This is the Blue Bottle
  // move — type as overlay annotation in the lower corner of a
  // photo-dominant frame, never centered mid-image.
  const cornerAlign: 'left' | 'right' | null =
    contentV === 'bottom' && (props.cta_align === 'left' || props.cta_align === 'right')
      ? props.cta_align
      : null;
  const overlayGradient = cornerAlign
    ? // Heavier bottom shade so corner-positioned text reads cleanly
      `linear-gradient(180deg, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.20) 50%, rgba(0,0,0,0.78) 100%)`
    : cinematic
      ? `linear-gradient(180deg, rgba(0,0,0,0.20) 0%, rgba(0,0,0,0.75) 100%)`
      : `linear-gradient(180deg, rgba(0,0,0,0.20) 0%, rgba(0,0,0,0.55) 100%)`;
  // Heavier display weight overrides the preset's `light` value when
  // type is competing with a busy photo — a thin display weight gets
  // visually swallowed by photographic detail. Keep preset weight for
  // standard fullscreen; bump for cinematic.
  const cinematicDisplayStyle = {
    ...displayStyle(tokens, 'xl'),
    fontWeight: cinematic ? 600 : (displayStyle(tokens).fontWeight as number),
  };
  const minH = cinematic ? '88vh' : '64vh';
  return (
    <section
      className={`relative overflow-hidden px-6 ${cinematic ? 'py-24 md:py-32' : 'py-16'} ${cornerAlign ? '' : 'text-center'}`}
      style={{ color: background, background: dark, minHeight: minH }}
    >
      {ctx.heroImageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={ctx.heroImageUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{ background: `radial-gradient(circle at 30% 30%, ${primary} 0%, ${dark} 75%)` }}
        />
      )}
      <div className="absolute inset-0" style={{ background: overlayGradient }} />
      {cornerAlign ? (
        // ============= CORNER VARIANT (Blue Bottle move) =============
        <div
          className={`absolute z-10 max-w-xl space-y-4 ${cornerAlign === 'right' ? 'right-6 md:right-12' : 'left-6 md:left-12'}`}
          style={{ bottom: cinematic ? 56 : 40 }}
        >
          {props.eyebrow_text && (
            <span
              className="block text-xs uppercase tracking-[0.32em] opacity-90"
              style={{
                color: background,
                fontFamily: 'var(--font-body, var(--theme-body, var(--font-sans, monospace)))',
                fontFeatureSettings: '"smcp"',
              }}
            >
              {props.eyebrow_text}
            </span>
          )}
          <h1
            className="text-4xl md:text-6xl lg:text-7xl leading-[0.95] tracking-tight"
            style={cinematicDisplayStyle}
          >
            {ctx.name}
          </h1>
          {ctx.tagline && (
            <p
              className="text-base md:text-lg opacity-95 max-w-md leading-[1.55]"
              style={bodyStyle()}
            >
              {ctx.tagline}
            </p>
          )}
          {!ctaHidden(props) && (
            <div className="flex pt-2">
              <a
                href={props.cta_href ?? '/menu'}
                className={`inline-block rounded-full font-medium ${ctaSizeClass(props.cta_size ?? 'lg')}`}
                style={{ background, color: primary }}
              >
                {props.cta_label ?? 'Lihat Menu →'}
              </a>
            </div>
          )}
        </div>
      ) : (
        // ============= CENTERED VARIANT (default fullscreen) =============
        <>
          <div className={`absolute inset-0 flex flex-col ${vAlignClass(contentV)} px-6`}>
            <div className="relative z-10 max-w-2xl mx-auto space-y-5 w-full">
              {props.eyebrow_text && (
                <span
                  className="block text-xs uppercase tracking-[0.32em] opacity-90"
                  style={{
                    color: background,
                    fontFamily: 'var(--font-body, var(--theme-body, var(--font-sans, monospace)))',
                    fontFeatureSettings: '"smcp"',
                  }}
                >
                  {props.eyebrow_text}
                </span>
              )}
              <Lockup ctx={ctx} tokens={tokens} />
              {ctx.tagline && (
                <p
                  className={`${cinematic ? 'text-xl' : 'text-lg'} opacity-95 max-w-xl mx-auto leading-relaxed`}
                  style={bodyStyle()}
                >
                  {ctx.tagline}
                </p>
              )}
              {props.subhead && (
                <p className="text-sm opacity-80 max-w-lg mx-auto" style={bodyStyle()}>
                  {props.subhead}
                </p>
              )}
              {!ctaHidden(props) && !ctaBottom && !ctaTop && (
                <div className={`flex mt-2 ${rowAlignClass(props.cta_align)}`}>
                  <a
                    href={props.cta_href ?? '/menu'}
                    className={`inline-block rounded-full font-medium ${ctaSizeClass(props.cta_size ?? 'lg')}`}
                    style={{ background, color: primary }}
                  >
                    {props.cta_label ?? 'Lihat Menu →'}
                  </a>
                </div>
              )}
            </div>
          </div>
          {!ctaHidden(props) && (ctaBottom || ctaTop) && (
            <div
              className={`absolute inset-x-0 z-10 flex px-6 ${rowAlignClass(props.cta_align)}`}
              style={ctaBottom ? { bottom: 32 } : { top: 32 }}
            >
              <a
                href={props.cta_href ?? '/menu'}
                className={`inline-block rounded-full font-medium ${ctaSizeClass(props.cta_size ?? 'lg')}`}
                style={{ background, color: primary }}
              >
                {props.cta_label ?? 'Lihat Menu →'}
              </a>
            </div>
          )}
        </>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------
// EDITORIAL — 12-col grid with large display headline and side image.
// Graceful degradation: when no heroImageUrl + logo present, the right
// column shows the logo at large scale instead of an empty placeholder.
// This case happens disproportionately during early onboarding (logo
// uploaded but no menu photos yet) — the variant must read intentional,
// not unfinished.
// ---------------------------------------------------------------------------
function Editorial({
  ctx,
  props,
  tokens,
}: {
  ctx: SectionComponentProps['ctx'];
  props: HeroProps;
  tokens: ThemeTokens;
}) {
  const { primary, dark } = ctx.colors;
  const hasImage = Boolean(ctx.heroImageUrl);
  const hasLogo = Boolean(ctx.logoUrl);
  return (
    <section
      className="px-6 py-20 md:py-28 lg:py-32"
      style={{ background: fieldBackground(tokens, ctx.colors), color: dark }}
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid gap-10 md:gap-14 lg:gap-20 md:grid-cols-12 items-center">
          <div className="md:col-span-7 space-y-6">
            {props.eyebrow_text && (
              <Eyebrow tokens={tokens} ctx={ctx}>
                {props.eyebrow_text}
              </Eyebrow>
            )}
            <h1
              className="text-5xl md:text-7xl lg:text-[5.5rem] leading-[0.95] tracking-tight"
              style={displayStyle(tokens, 'xl')}
            >
              {ctx.name}
            </h1>
            {/* Decorative rule — Lula-style editorial flourish. Single
                accent-colored line at brand primary, sparse deployment. */}
            <div
              className="h-px w-16 md:w-24"
              style={{ background: primary, opacity: 0.6 }}
            />
            {ctx.tagline && (
              <p
                className="text-lg md:text-xl opacity-80 max-w-lg leading-[1.55]"
                style={bodyStyle()}
              >
                {ctx.tagline}
              </p>
            )}
            <div
              className={`flex items-center gap-4 pt-2 ${rowAlignClass(props.cta_align ?? 'left')}`}
            >
              {!ctaHidden(props) && (
                <a
                  href={props.cta_href ?? '/menu'}
                  className={`inline-block rounded-full font-medium text-white ${ctaSizeClass(props.cta_size ?? 'lg')}`}
                  style={{ background: primary }}
                >
                  {props.cta_label ?? 'Lihat Menu'}
                </a>
              )}
            </div>
          </div>
          <div className="md:col-span-5">
            {hasImage ? (
              // Photo-as-art-object: clean rectangle, no border, no tint.
              // Lula treatment — let the photograph carry without visual
              // crutches. Aspect bumped from 3/4 to 4/5 for more vertical
              // presence next to the oversized headline.
              <div className="aspect-[4/5] rounded-sm overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ctx.heroImageUrl!}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </div>
            ) : hasLogo ? (
              // Graceful degradation: logo as focal point.
              <div
                className="aspect-[4/5] rounded-sm overflow-hidden flex items-center justify-center"
                style={{ background: `${primary}10` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ctx.logoUrl!}
                  alt=""
                  className="w-3/5 max-w-[220px] aspect-square rounded-2xl object-cover"
                  style={{ boxShadow: `0 12px 40px -16px ${primary}55` }}
                />
              </div>
            ) : (
              <div
                className="aspect-[4/5] rounded-sm"
                style={{ background: `${primary}0a` }}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// WORDMARK-OVERLAY — full-bleed heroImageUrl with restaurant name as
// oversized typographic display. The wordmark IS the brand mark in this
// variant; if a logo also exists it renders as a small corner mark for
// brand consistency without competing with the wordmark.
//
// Best-fit for short brand names (≤3 words AND ≤18 chars). Long names
// scale down responsively but the visual idea works best on short names
// — the AI selection rules (PR-C) gate this variant on name length so
// it only fires for the right shape.
// ---------------------------------------------------------------------------
function WordmarkOverlay({
  ctx,
  props,
  tokens,
}: {
  ctx: SectionComponentProps['ctx'];
  props: HeroProps;
  tokens: ThemeTokens;
}) {
  const { primary, background, dark } = ctx.colors;
  const nameWordCount = ctx.name.trim().split(/\s+/).length;
  const isShort = nameWordCount <= 3 && ctx.name.length <= 18;
  // Type scale shrinks for longer names so they don't blow out a single
  // line. Short names get the full cinematic display treatment.
  const sizeClass = isShort
    ? 'text-6xl sm:text-7xl md:text-8xl lg:text-9xl'
    : 'text-4xl sm:text-5xl md:text-6xl';
  return (
    <section
      className="relative overflow-hidden px-6 py-24 md:py-32"
      style={{ color: background, background: dark, minHeight: '78vh' }}
    >
      {ctx.heroImageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={ctx.heroImageUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{ background: `linear-gradient(150deg, ${primary} 0%, ${dark} 110%)` }}
        />
      )}
      <div
        className="absolute inset-0"
        style={{ background: `linear-gradient(180deg, rgba(0,0,0,0.30) 0%, rgba(0,0,0,0.55) 100%)` }}
      />
      {/* Logo as small corner mark — top-left for asymmetry; doesn't
          compete with the centered wordmark below. */}
      {ctx.logoUrl && (
        <div className="absolute top-6 left-6 z-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ctx.logoUrl}
            alt=""
            className="h-12 w-12 rounded-xl object-cover ring-1 ring-white/40"
          />
        </div>
      )}
      <div className="absolute inset-0 flex flex-col justify-center items-center px-6 text-center">
        <div className="relative z-10 max-w-4xl space-y-5">
          <h1
            className={`${sizeClass} leading-[0.95] tracking-tight`}
            style={displayStyle(tokens, 'xl')}
          >
            {ctx.name}
          </h1>
          {ctx.tagline && (
            <p
              className="text-base md:text-lg opacity-90 max-w-xl mx-auto leading-relaxed"
              style={bodyStyle()}
            >
              {ctx.tagline}
            </p>
          )}
        </div>
      </div>
      {!ctaHidden(props) && (
        <div className={`absolute inset-x-0 z-10 flex px-6 ${rowAlignClass(props.cta_align ?? 'center')}`} style={{ bottom: 36 }}>
          <a
            href={props.cta_href ?? '/menu'}
            className={`inline-block rounded-full font-medium ${ctaSizeClass(props.cta_size ?? 'lg')}`}
            style={{ background, color: primary }}
          >
            {props.cta_label ?? 'Lihat Menu →'}
          </a>
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------
// PHOTO-COLLAGE — asymmetric mosaic of 3-5 menu item photos with the
// restaurant name + tagline in a colored card overlay. Selected when no
// heroImageUrl exists but the menu has enough item photography to carry
// the section visually (Sandwicherie case: 178 of 265 items have photos).
//
// Falls back to a simpler grid if there aren't enough photos.
// ---------------------------------------------------------------------------
function PhotoCollage({
  ctx,
  props,
  tokens,
}: {
  ctx: SectionComponentProps['ctx'];
  props: HeroProps;
  tokens: ThemeTokens;
}) {
  const { primary, background, dark } = ctx.colors;
  // Source up to 5 photos from menu items, prioritizing items with images.
  const photos = ctx.menuCategories
    .flatMap((c) => c.items)
    .map((i) => i.image_url)
    .filter((u): u is string => Boolean(u))
    .slice(0, 5);

  if (photos.length === 0) {
    // No photos — degrade to a fullscreen with no image (gradient bg).
    return <Fullscreen ctx={ctx} props={props} tokens={tokens} />;
  }

  // Asymmetric layout: large left, smaller right stack. Visual weight on
  // the left preserves a clear focal area for the name/tagline card.
  const [hero, ...rest] = photos;
  return (
    <section
      className="relative px-4 py-12 md:py-16"
      style={{ background: fieldBackground(tokens, ctx.colors), color: dark }}
    >
      <div className="max-w-6xl mx-auto">
        <div className="relative grid grid-cols-1 md:grid-cols-2 gap-3" style={{ minHeight: 480 }}>
          <div
            className="aspect-[4/5] md:aspect-auto md:h-full rounded-2xl overflow-hidden"
            style={{ background: `${primary}14` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero} alt="" className="h-full w-full object-cover" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {rest.slice(0, 4).map((src, i) => (
              <div
                key={`${src}-${i}`}
                className="aspect-square rounded-2xl overflow-hidden"
                style={{ background: `${primary}10` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-cover" />
              </div>
            ))}
            {/* If fewer than 4 secondary photos, fill with brand-tinted
                placeholders to keep the grid visually balanced. */}
            {rest.length < 4 &&
              Array.from({ length: 4 - rest.length }).map((_, i) => (
                <div
                  key={`fill-${i}`}
                  className="aspect-square rounded-2xl"
                  style={{ background: `${primary}0c` }}
                />
              ))}
          </div>

          {/* Name + tagline card overlapping bottom-left. */}
          <div
            className="absolute left-2 md:left-4 bottom-2 md:bottom-4 max-w-sm rounded-2xl p-5 shadow-xl"
            style={{ background, color: dark }}
          >
            <Eyebrow tokens={tokens} ctx={ctx}>
              {ctx.menuCategories[0]?.name ?? 'Menu'}
            </Eyebrow>
            <h1
              className="text-2xl md:text-3xl mt-2 leading-tight tracking-tight"
              style={displayStyle(tokens)}
            >
              {ctx.name}
            </h1>
            {ctx.tagline && (
              <p className="mt-2 text-sm opacity-80 leading-relaxed" style={bodyStyle()}>
                {ctx.tagline}
              </p>
            )}
            {!ctaHidden(props) && (
              <div className="mt-3">
                <a
                  href={props.cta_href ?? '/menu'}
                  className={`inline-block rounded-full font-medium text-white ${ctaSizeClass(props.cta_size ?? 'sm')}`}
                  style={{ background: primary }}
                >
                  {props.cta_label ?? 'Lihat Menu →'}
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// EDITORIAL-QUOTE — refinement of editorial. Pull-quote tagline rendered
// as oversized italic display, eyebrow text + restaurant name in a
// smaller register, optional small image. For tenants with a strong
// narrative tagline.
// ---------------------------------------------------------------------------
function EditorialQuote({
  ctx,
  props,
  tokens,
}: {
  ctx: SectionComponentProps['ctx'];
  props: HeroProps;
  tokens: ThemeTokens;
}) {
  const { primary, dark } = ctx.colors;
  const tagline = ctx.tagline?.trim();
  // Tagline carries the visual weight here. Without one, fall back to
  // editorial which leads with the name.
  if (!tagline) {
    return <Editorial ctx={ctx} props={props} tokens={tokens} />;
  }
  return (
    <section
      className="px-6 py-20 md:py-28"
      style={{ background: fieldBackground(tokens, ctx.colors), color: dark }}
    >
      <div className="max-w-3xl mx-auto text-center space-y-8">
        <Eyebrow tokens={tokens} ctx={ctx}>
          {ctx.name}
        </Eyebrow>
        <blockquote
          className="text-3xl md:text-5xl leading-[1.15] tracking-tight"
          style={{
            ...displayStyle(tokens, 'xl'),
            fontStyle: 'italic',
          }}
        >
          &ldquo;{tagline}&rdquo;
        </blockquote>
        {(ctx.heroImageUrl || ctx.logoUrl) && (
          <div className="flex items-center justify-center pt-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={(ctx.heroImageUrl ?? ctx.logoUrl)!}
              alt=""
              className="h-16 w-16 md:h-20 md:w-20 rounded-2xl object-cover"
              style={{ boxShadow: `0 8px 32px -12px ${primary}44` }}
            />
          </div>
        )}
        {!ctaHidden(props) && (
          <div className={`flex pt-2 ${rowAlignClass(props.cta_align ?? 'center')}`}>
            <a
              href={props.cta_href ?? '/menu'}
              className={`inline-block rounded-full font-medium text-white ${ctaSizeClass(props.cta_size)}`}
              style={{ background: primary }}
            >
              {props.cta_label ?? 'Lihat Menu'}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
