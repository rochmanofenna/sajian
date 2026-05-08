// About section — restaurant story / origin blurb. Variants: simple,
// with_image, story (timeline). Exposes text_align, image_position,
// heading_size, cta_* props so the AI can route layout requests through
// update_section_props.
//
// Vertical rhythm follows the scale in docs/codegen-audit-2026-04-27.md
// (Layer 1.3): py-16 default. The aside_slot wrapper at line ~80 keeps
// pb-10 -mt-4 as authored — that's a deliberate split-section overlap
// pattern, not section vertical rhythm.
//
// AI-PROVENANCE: renders owner-authored data only. Empty body / timeline
// MUST suppress the section — never substitute generic prose, invented
// origin stories, or placeholder timelines. Owner flagged 2026-05-03
// after a "hadir buat ngasih pengalaman bersantap…" fallback shipped
// to public storefronts. Owner-approved AI drafts will be gated via the
// upcoming provenance schema.

import type { SectionComponentProps } from '@/lib/storefront/section-types';
import {
  ctaSizeClass,
  headingSizeClass,
  rowAlignClass,
  textAlignClass,
  type Align,
  type CtaSize,
} from './cta';
import { SlotRenderer } from '@/components/storefront/SlotRenderer';

interface TimelineEntry {
  year: string;
  title: string;
  body?: string;
}

interface AboutProps {
  heading?: string;
  body?: string;
  image_url?: string;
  timeline?: TimelineEntry[];
  text_align?: Align;
  image_position?: 'left' | 'right';
  heading_size?: CtaSize;
  cta_label?: string;
  cta_href?: string;
  cta_size?: CtaSize;
  cta_align?: Align;
  // Opt-in — About is primarily copy; the CTA only renders when truthy.
  cta_visible?: boolean;
  // Phase 1 slot hook: a small tree rendered next to / under the body
  // (useful for a credentials badge, social proof, etc.).
  aside_slot?: unknown;
}

function ctaVisible(props: AboutProps): boolean {
  return props.cta_visible === true && Boolean(props.cta_label);
}

function Cta({
  ctx,
  props,
}: {
  ctx: SectionComponentProps['ctx'];
  props: AboutProps;
}) {
  if (!ctaVisible(props)) return null;
  return (
    <div className={`flex mt-2 ${rowAlignClass(props.cta_align ?? props.text_align ?? 'left')}`}>
      <a
        href={props.cta_href ?? '/menu'}
        className={`inline-block rounded-full font-medium text-white ${ctaSizeClass(props.cta_size)}`}
        style={{ background: ctx.colors.primary }}
      >
        {props.cta_label}
      </a>
    </div>
  );
}

export function About({ section, ctx, props }: SectionComponentProps<AboutProps>) {
  // Suppress when owner hasn't authored any body content. Heading
  // auto-generates from ctx.name; without a body / timeline the
  // section would render as a dead "Tentang {name}" with nothing
  // underneath. Previous fallback prose ("hadir buat ngasih...")
  // shipped AI-fabricated origin stories — owner flagged 2026-05-03.
  const hasBody = Boolean(props.body?.trim());
  const hasTimeline =
    section.variant === 'story' && Boolean(props.timeline?.length);
  if (!hasBody && !hasTimeline) return null;

  const base = (() => {
    if (section.variant === 'with_image') return <WithImage ctx={ctx} props={props} />;
    if (section.variant === 'story') return <Story ctx={ctx} props={props} />;
    return <Simple ctx={ctx} props={props} />;
  })();
  if (!props.aside_slot) return base;
  return (
    <>
      {base}
      <div className="px-6 pb-10 -mt-4" style={{ background: ctx.colors.background }}>
        <div className="max-w-2xl mx-auto">
          <SlotRenderer tree={props.aside_slot} />
        </div>
      </div>
    </>
  );
}

function Simple({ ctx, props }: { ctx: SectionComponentProps['ctx']; props: AboutProps }) {
  const align = props.text_align ?? 'left';
  return (
    <section className="px-6 py-16" style={{ background: ctx.colors.background, color: ctx.colors.dark }}>
      <div className={`max-w-xl mx-auto space-y-3 ${textAlignClass(align)}`}>
        <h2
          className={`font-semibold tracking-tight ${headingSizeClass(props.heading_size)}`}
          style={{ color: ctx.colors.primary, fontFamily: 'var(--font-display, serif)' }}
        >
          {props.heading ?? `Tentang ${ctx.name}`}
        </h2>
        {props.body && (
          <p className="text-sm leading-relaxed opacity-80">{props.body}</p>
        )}
        <Cta ctx={ctx} props={props} />
      </div>
    </section>
  );
}

function WithImage({ ctx, props }: { ctx: SectionComponentProps['ctx']; props: AboutProps }) {
  const imageLeft = props.image_position === 'left';
  const align = props.text_align ?? 'left';
  const imageBlock = (
    // Photo-as-art-object treatment. Aspect-[4/5] vertical for more
    // editorial presence next to copy. No border, no tint — let the
    // photograph carry the section.
    <div className="aspect-[4/5] rounded-sm overflow-hidden">
      {(props.image_url ?? ctx.heroImageUrl) ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={props.image_url ?? ctx.heroImageUrl!}
          alt=""
          className="h-full w-full object-cover"
        />
      ) : (
        <div
          className="h-full w-full flex items-center justify-center opacity-40 text-sm"
          style={{ background: `${ctx.colors.primary}10` }}
        >
          Foto suasana
        </div>
      )}
    </div>
  );
  const copyBlock = (
    <div className={`space-y-5 ${textAlignClass(align)}`}>
      <h2
        className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.05]"
        style={{
          color: ctx.colors.primary,
          fontFamily: 'var(--font-heading, var(--theme-display, var(--font-display, serif)))',
        }}
      >
        {props.heading ?? `Tentang ${ctx.name}`}
      </h2>
      <div
        className="h-px w-12"
        style={{ background: ctx.colors.primary, opacity: 0.5 }}
      />
      {props.body && (
        <p
          className="text-base md:text-lg leading-[1.65] opacity-85 max-w-prose"
          style={{ fontFamily: 'var(--font-body, var(--theme-body, var(--font-sans, system-ui, sans-serif)))' }}
        >
          {props.body}
        </p>
      )}
      <Cta ctx={ctx} props={props} />
    </div>
  );
  // Reference unused var to satisfy lint (heading_size remains in interface
  // for backwards-compat callers; actual size is now driven by editorial
  // hierarchy, not per-section).
  void headingSizeClass;
  return (
    <section
      className="px-6 py-20 md:py-24"
      style={{ background: ctx.colors.background, color: ctx.colors.dark }}
    >
      <div className="max-w-5xl mx-auto grid gap-10 md:gap-14 lg:gap-20 md:grid-cols-2 items-center">
        {imageLeft ? imageBlock : copyBlock}
        {imageLeft ? copyBlock : imageBlock}
      </div>
    </section>
  );
}

function Story({ ctx, props }: { ctx: SectionComponentProps['ctx']; props: AboutProps }) {
  // Owner-authored entries only — no fallback timeline. The previous
  // "2021 Awal / 2023 Tumbuh / Sekarang" fallback shipped a fabricated
  // company history (specific years, "dapur rumah", "satu resep
  // keluarga", "gerai pertama") to public storefronts regardless of
  // whether the restaurant matched that arc.
  const entries: TimelineEntry[] = props.timeline ?? [];

  const align = props.text_align ?? 'left';

  return (
    <section className="px-6 py-16" style={{ background: ctx.colors.background, color: ctx.colors.dark }}>
      <div className={`max-w-2xl mx-auto space-y-6 ${textAlignClass(align)}`}>
        <h2
          className={`font-semibold tracking-tight ${headingSizeClass(props.heading_size)}`}
          style={{ color: ctx.colors.primary, fontFamily: 'var(--font-display, serif)' }}
        >
          {props.heading ?? 'Perjalanan kami'}
        </h2>
        {props.body && <p className="text-sm leading-relaxed opacity-80">{props.body}</p>}
        {entries.length > 0 && (
          <ol
            className={`space-y-5 border-l ${
              align === 'right' ? 'pr-5 ml-auto text-right' : 'pl-5'
            }`}
            style={{ borderColor: `${ctx.colors.primary}30` }}
          >
            {entries.map((e, i) => (
              <li key={`${e.year}-${i}`} className="relative">
                <span
                  className="absolute top-1.5 h-2.5 w-2.5 rounded-full"
                  style={{
                    background: ctx.colors.primary,
                    left: align === 'right' ? 'auto' : '-21px',
                    right: align === 'right' ? '-21px' : 'auto',
                  }}
                />
                <div
                  className="text-xs uppercase tracking-[0.2em] opacity-60"
                  style={{ fontFamily: 'var(--font-mono, monospace)' }}
                >
                  {e.year}
                </div>
                <div className="text-base font-semibold mt-0.5">{e.title}</div>
                {e.body && <p className="text-sm opacity-75 mt-1 leading-relaxed">{e.body}</p>}
              </li>
            ))}
          </ol>
        )}
        <Cta ctx={ctx} props={props} />
      </div>
    </section>
  );
}
